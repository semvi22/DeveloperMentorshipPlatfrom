package com.mentorship.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mentorship.backend.dto.MentorProfileResponse;
import com.mentorship.backend.dto.StudentProfileResponse;

import com.mentorship.backend.entity.User;
import com.mentorship.backend.repository.MentorFollowRepository;
import com.mentorship.backend.repository.UserRepository;

@RestController
@RequestMapping("/api/mentor")
public class MentorController {

    private final UserRepository userRepository;
    private final MentorFollowRepository mentorFollowRepository;

    public MentorController(
            UserRepository userRepository,
            MentorFollowRepository mentorFollowRepository) {

        this.userRepository = userRepository;
        this.mentorFollowRepository = mentorFollowRepository;
    }

    // Mentor dashboard
    @GetMapping("/dashboard")
    public String mentorDashboard() {
        return "Welcome to Mentor Dashboard!";
    }

    // Get logged-in mentor profile
    @GetMapping("/profile")
    public ResponseEntity<MentorProfileResponse> getMentorProfile(
            Authentication authentication) {

        String email = authentication.getName();

        User mentor = userRepository.findByEmail(email);

        if (mentor == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"MENTOR".equals(mentor.getRole())) {
            return ResponseEntity.status(403).build();
        }

        MentorProfileResponse response = new MentorProfileResponse(
                mentor.getId(),
                mentor.getName(),
                mentor.getEmail(),
                mentor.getCompany(),
                mentor.getJobTitle(),
                mentor.getExperience(),
                mentor.getPortfolio(),
                mentor.getLinkedin(),
                mentor.getIntroduction()
        );

        return ResponseEntity.ok(response);
    }

    // Get students following the logged-in mentor
    @GetMapping("/followers")
    public ResponseEntity<List<StudentProfileResponse>> getMyFollowers(
            Authentication authentication) {

        String email = authentication.getName();

        User mentor = userRepository.findByEmail(email);

        if (mentor == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"MENTOR".equals(mentor.getRole())
                || !"APPROVED".equals(mentor.getMentorStatus())) {
            return ResponseEntity.status(403).build();
        }

        List<StudentProfileResponse> followers =
                mentorFollowRepository.findByMentor_Id(mentor.getId())
                .stream()
                .map(follow -> {
                    User student = follow.getStudent();

                    return new StudentProfileResponse(
                            student.getId(),
                            student.getName(),
                            student.getEmail(),
                            student.getPhone(),
                            student.getCollegeName(),
                            student.getGithub(),
                            student.getLinkedin()
                    );
                })
                .toList();

        return ResponseEntity.ok(followers);
    }
}