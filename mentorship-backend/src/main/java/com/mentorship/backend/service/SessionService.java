package com.mentorship.backend.service;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.mentorship.backend.entity.Session;
import com.mentorship.backend.entity.SessionStatus;
import com.mentorship.backend.entity.User;
import com.mentorship.backend.repository.SessionRepository;
import com.mentorship.backend.repository.UserRepository;

@Service
public class SessionService {

    private static final ZoneId INDIA_ZONE =
            ZoneId.of("Asia/Kolkata");

    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;

    public SessionService(
            SessionRepository sessionRepository,
            UserRepository userRepository) {

        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
    }

    // Create a session using the authenticated mentor
    public Session createSession(
            Session session, String mentorEmail) {

        User mentor = userRepository.findByEmailAndRole(
                mentorEmail, "MENTOR");

        if (mentor == null ||
                !"APPROVED".equals(mentor.getMentorStatus())) {
            throw new IllegalArgumentException(
                    "Only approved mentors can create sessions");
        }

        User student = userRepository.findByEmailAndRole(
                session.getStudentEmail(), "STUDENT");

        if (student == null) {
            throw new IllegalArgumentException(
                    "Student account not found");
        }

        if (session.getStartTime() == null) {
            throw new IllegalArgumentException(
                    "Session date and time are required");
        }

        LocalDateTime now = LocalDateTime.now(INDIA_ZONE);

        if (!session.getStartTime().isAfter(now)) {
            throw new IllegalArgumentException(
                    "Session must be in the future");
        }

        if (session.getDurationMinutes() == null ||
                session.getDurationMinutes() <= 0) {
            throw new IllegalArgumentException(
                    "Invalid session duration");
        }

        session.setMentorEmail(mentorEmail);
        session.setRoomId(UUID.randomUUID().toString());
        session.setStatus(SessionStatus.SCHEDULED);

        return sessionRepository.save(session);
    }

    // Get mentor's own sessions
    public List<Session> getMentorSessions(String email) {
        return sessionRepository.findByMentorEmail(email);
    }

    // Get student's own sessions
    public List<Session> getStudentSessions(String email) {
        return sessionRepository.findByStudentEmail(email);
    }

    // Only the assigned mentor can update session status
    public Session updateSessionStatus(
            Long id,
            SessionStatus status,
            String mentorEmail) {

        Session session = sessionRepository
                .findByIdAndMentorEmail(id, mentorEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Session not found or access denied"));

        if (status == null) {
            throw new IllegalArgumentException(
                    "Session status is required");
        }

        if (session.getStatus() == SessionStatus.COMPLETED ||
                session.getStatus() == SessionStatus.CANCELLED) {
            throw new IllegalArgumentException(
                    "Session is already closed");
        }

        if ((status == SessionStatus.ONGOING ||
                status == SessionStatus.COMPLETED) &&
                !isSessionActive(session)) {

            throw new IllegalArgumentException(
                    "Session is outside its scheduled time.");
        }

        session.setStatus(status);

        return sessionRepository.save(session);
    }

    // End meeting immediately using its room ID
    public Session endMeeting(
            String roomId, String mentorEmail) {

        Session session = sessionRepository
                .findByMentorEmail(mentorEmail)
                .stream()
                .filter(s -> roomId.equals(s.getRoomId()))
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Meeting not found or access denied"));

        if (session.getStatus() == SessionStatus.COMPLETED ||
                session.getStatus() == SessionStatus.CANCELLED) {

            throw new IllegalArgumentException(
                    "Meeting is already closed");
        }

        session.setStatus(SessionStatus.COMPLETED);

        return sessionRepository.save(session);
    }

    // Check whether the session is within its scheduled time
    public boolean isSessionActive(Session session) {

        if (session.getStartTime() == null ||
                session.getDurationMinutes() == null) {
            return false;
        }

        LocalDateTime now = LocalDateTime.now(INDIA_ZONE);

        LocalDateTime start = session.getStartTime();

        LocalDateTime end = start.plusMinutes(
                session.getDurationMinutes());

        if (now.isBefore(start)) {
            return false;
        }

        if (!now.isBefore(end)) {

            if (session.getStatus() != SessionStatus.COMPLETED &&
                    session.getStatus() != SessionStatus.CANCELLED) {

                session.setStatus(SessionStatus.COMPLETED);
                sessionRepository.save(session);
            }

            return false;
        }

        return true;
    }
}