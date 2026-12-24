package com.mentorship.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mentorship.backend.entity.Session;
import com.mentorship.backend.entity.SessionStatus;

import java.util.Optional;


public interface SessionRepository extends JpaRepository<Session, Long> {

    List<Session> findByMentorEmail(String mentorEmail);

    List<Session> findByStudentEmail(String studentEmail);

    List<Session> findByStatus(SessionStatus status);
    Optional<Session> findByIdAndMentorEmail(
            Long id, String mentorEmail);

    Optional<Session> findByIdAndStudentEmail(
            Long id, String studentEmail);
    Optional<Session> findByRoomId(String roomId);
}