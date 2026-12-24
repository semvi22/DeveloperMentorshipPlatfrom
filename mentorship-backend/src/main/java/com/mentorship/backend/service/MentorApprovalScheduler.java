package com.mentorship.backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.mentorship.backend.entity.User;
import com.mentorship.backend.repository.UserRepository;

@Component
public class MentorApprovalScheduler {

    private final UserRepository userRepository;

    public MentorApprovalScheduler(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Check every 10 seconds
    @Scheduled(fixedRate = 10000)
    public void approveMentorsAutomatically() {

        LocalDateTime approvalTime =
                LocalDateTime.now().minusMinutes(5);

        List<User> pendingMentors =
                userRepository.findByRoleAndMentorStatusAndCreatedAtBefore(
                        "MENTOR",
                        "PENDING",
                        approvalTime
                );

        for (User mentor : pendingMentors) {

            mentor.setMentorStatus("APPROVED");

            userRepository.save(mentor);

            System.out.println(
                    "Mentor approved automatically: "
                    + mentor.getEmail()
            );
        }
    }
}