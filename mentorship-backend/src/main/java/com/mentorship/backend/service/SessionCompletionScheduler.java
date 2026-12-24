package com.mentorship.backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.mentorship.backend.entity.Session;
import com.mentorship.backend.entity.SessionStatus;
import com.mentorship.backend.repository.SessionRepository;

@Component
public class SessionCompletionScheduler {

    private final SessionRepository sessionRepository;

    public SessionCompletionScheduler(
            SessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    // Check session status every 10 seconds
    @Scheduled(fixedRate = 10000)
    public void updateSessionStatuses() {

        LocalDateTime now = LocalDateTime.now();

        // Check scheduled sessions
        List<Session> scheduledSessions =
                sessionRepository.findByStatus(
                        SessionStatus.SCHEDULED);

        for (Session session : scheduledSessions) {

            if (session.getStartTime() == null ||
                    session.getDurationMinutes() == null) {
                continue;
            }

            LocalDateTime startTime = session.getStartTime();

            LocalDateTime endTime =
                    startTime.plusMinutes(
                            session.getDurationMinutes());

            if (!now.isBefore(endTime)) {

                session.setStatus(SessionStatus.COMPLETED);
                sessionRepository.save(session);

                System.out.println(
                        "Session completed automatically. ID: "
                        + session.getId());

            } else if (!now.isBefore(startTime)) {

                session.setStatus(SessionStatus.ONGOING);
                sessionRepository.save(session);

                System.out.println(
                        "Session started automatically. ID: "
                        + session.getId());
            }
        }

        // Complete sessions that are already ongoing
        List<Session> ongoingSessions =
                sessionRepository.findByStatus(
                        SessionStatus.ONGOING);

        for (Session session : ongoingSessions) {

            if (session.getStartTime() == null ||
                    session.getDurationMinutes() == null) {
                continue;
            }

            LocalDateTime endTime =
                    session.getStartTime().plusMinutes(
                            session.getDurationMinutes());

            if (!now.isBefore(endTime)) {

                session.setStatus(SessionStatus.COMPLETED);
                sessionRepository.save(session);

                System.out.println(
                        "Session completed automatically. ID: "
                        + session.getId());
            }
        }
    }
}