package com.mentorship.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.mentorship.backend.entity.User;

import java.time.LocalDateTime;
import java.util.List;


public interface UserRepository extends JpaRepository<User, Long> {

    boolean existsByEmail(String email);
    

    User findByEmail(String email);
    User findByEmailAndRole(String email, String role);
    List<User> findByRoleAndMentorStatusAndCreatedAtBefore(
            String role,
            String mentorStatus,
            LocalDateTime createdAt
    );
    List<User> findByRoleAndMentorStatus(
    		String role,
    		String mentorStatus
    		);
}