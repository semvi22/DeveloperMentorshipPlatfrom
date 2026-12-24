package com.mentorship.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.mentorship.backend.entity.MentorFollow;

import org.springframework.transaction.annotation.Transactional;

public interface MentorFollowRepository
        extends JpaRepository<MentorFollow, Long> {

    List<MentorFollow> findByMentor_Id(Long mentorId);

    List<MentorFollow> findByStudent_Id(Long studentId);

    boolean existsByStudent_IdAndMentor_Id(
            Long studentId, Long mentorId);

    @Transactional
    void deleteByStudent_IdAndMentor_Id(Long studentId, Long mentorId);

    long countByMentor_Id(Long mentorId);
}