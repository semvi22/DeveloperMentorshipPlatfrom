package com.mentorship.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mentorship.backend.dto.MentorProfileResponse;
import com.mentorship.backend.dto.StudentProfileRequest;
import com.mentorship.backend.dto.StudentProfileResponse;
import com.mentorship.backend.entity.MentorFollow;
import com.mentorship.backend.entity.User;
import com.mentorship.backend.repository.MentorFollowRepository;
import com.mentorship.backend.repository.UserRepository;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    private final UserRepository userRepository;
    private final MentorFollowRepository mentorFollowRepository;

    public StudentController(
            UserRepository userRepository,
            MentorFollowRepository mentorFollowRepository) {

        this.userRepository = userRepository;
        this.mentorFollowRepository = mentorFollowRepository;
    }

    // Student dashboard
    @GetMapping("/dashboard")
    public String studentDashboard() {
        return "Welcome to Student Dashboard!";
    }

    // Get all approved mentors
    @GetMapping("/approved-mentors")
    public ResponseEntity<List<MentorProfileResponse>> getApprovedMentors() {

        List<MentorProfileResponse> mentors =
                userRepository.findByRoleAndMentorStatus(
                        "MENTOR", "APPROVED")
                .stream()
                .map(mentor -> new MentorProfileResponse(
                        mentor.getId(),
                        mentor.getName(),
                        mentor.getEmail(),
                        mentor.getCompany(),
                        mentor.getJobTitle(),
                        mentor.getExperience(),
                        mentor.getPortfolio(),
                        mentor.getLinkedin(),
                        mentor.getIntroduction()
                ))
                .toList();

        return ResponseEntity.ok(mentors);
    }

    // Get logged-in student's profile
    @GetMapping("/profile")
    public ResponseEntity<StudentProfileResponse> getStudentProfile(
            Authentication authentication) {

        User student =
                userRepository.findByEmail(authentication.getName());

        if (student == null ||
                !"STUDENT".equals(student.getRole())) {
            return ResponseEntity.status(403).build();
        }

        StudentProfileResponse response =
                new StudentProfileResponse(
                        student.getId(),
                        student.getName(),
                        student.getEmail(),
                        student.getPhone(),
                        student.getCollegeName(),
                        student.getGithub(),
                        student.getLinkedin()
                );

        return ResponseEntity.ok(response);
    }

    // Update logged-in student's profile
    @PutMapping("/profile")
    public ResponseEntity<String> updateStudentProfile(
            @RequestBody StudentProfileRequest request,
            Authentication authentication) {

        User student =
                userRepository.findByEmail(authentication.getName());

        if (student == null ||
                !"STUDENT".equals(student.getRole())) {
            return ResponseEntity.status(403)
                    .body("Only students can update this profile.");
        }

        student.setName(request.getName());
        student.setPhone(request.getPhone());
        student.setCollegeName(request.getCollegeName());
        student.setGithub(request.getGithub());
        student.setLinkedin(request.getLinkedin());

        userRepository.save(student);

        return ResponseEntity.ok(
                "Student profile updated successfully!");
    }

    // Follow an approved mentor
    @PostMapping("/follow/{mentorId}")
    public ResponseEntity<String> followMentor(
            @PathVariable Long mentorId,
            Authentication authentication) {

        User student =
                userRepository.findByEmail(authentication.getName());

        if (student == null ||
                !"STUDENT".equals(student.getRole())) {
            return ResponseEntity.status(403)
                    .body("Only students can follow mentors.");
        }

        User mentor = userRepository.findById(mentorId)
                .orElse(null);

        if (mentor == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"MENTOR".equals(mentor.getRole()) ||
                !"APPROVED".equals(mentor.getMentorStatus())) {
            return ResponseEntity.badRequest()
                    .body("You can only follow approved mentors.");
        }

        if (mentorFollowRepository.existsByStudent_IdAndMentor_Id(
                student.getId(), mentorId)) {
            return ResponseEntity.badRequest()
                    .body("You are already following this mentor.");
        }

        MentorFollow follow = new MentorFollow();
        follow.setStudent(student);
        follow.setMentor(mentor);

        mentorFollowRepository.save(follow);

        return ResponseEntity.ok(
                "Mentor followed successfully!");
    }

    // Get mentors followed by the logged-in student
    @GetMapping("/following")
    public ResponseEntity<List<MentorProfileResponse>> getFollowing(
            Authentication authentication) {

        User student =
                userRepository.findByEmail(authentication.getName());

        if (student == null ||
                !"STUDENT".equals(student.getRole())) {
            return ResponseEntity.status(403).build();
        }

        List<MentorProfileResponse> following =
                mentorFollowRepository.findByStudent_Id(student.getId())
                .stream()
                .map(follow -> {
                    User mentor = follow.getMentor();

                    return new MentorProfileResponse(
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
                })
                .toList();

        return ResponseEntity.ok(following);
    }

    // Unfollow a mentor
    @DeleteMapping("/unfollow/{mentorId}")
    public ResponseEntity<String> unfollowMentor(
            @PathVariable Long mentorId,
            Authentication authentication) {

        User student =
                userRepository.findByEmail(authentication.getName());

        if (student == null ||
                !"STUDENT".equals(student.getRole())) {
            return ResponseEntity.status(403)
                    .body("Only students can unfollow mentors.");
        }

        User mentor = userRepository.findById(mentorId)
                .orElse(null);

        if (mentor == null) {
            return ResponseEntity.notFound().build();
        }

        boolean following =
                mentorFollowRepository.existsByStudent_IdAndMentor_Id(
                        student.getId(), mentorId);

        if (!following) {
            return ResponseEntity.badRequest()
                    .body("You are not following this mentor.");
        }

        mentorFollowRepository.deleteByStudent_IdAndMentor_Id(
                student.getId(), mentorId);

        return ResponseEntity.ok(
                "Mentor unfollowed successfully!");
    }
}