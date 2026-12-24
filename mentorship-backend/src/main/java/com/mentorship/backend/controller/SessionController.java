package com.mentorship.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.mentorship.backend.entity.Session;
import com.mentorship.backend.entity.SessionStatus;
import com.mentorship.backend.service.SessionService;

@RestController
@RequestMapping("/api/sessions")
@CrossOrigin(origins = "http://localhost:3000")
public class SessionController {

    private final SessionService sessionService;

    public SessionController(SessionService sessionService) {
        this.sessionService = sessionService;
    }

    // Mentor schedules a session
    @PostMapping("/schedule")
    public ResponseEntity<Session> scheduleSession(
            @RequestBody Session session,
            Authentication authentication) {

        Session savedSession = sessionService.createSession(
                session,
                authentication.getName());

        return ResponseEntity.ok(savedSession);
    }

    // Get logged-in mentor's sessions
    @GetMapping("/mentor")
    public ResponseEntity<List<Session>> getMentorSessions(
            Authentication authentication) {

        boolean isMentor = authentication.getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_MENTOR"));

        if (!isMentor) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(
                sessionService.getMentorSessions(
                        authentication.getName()));
    }

    // Get logged-in student's sessions
    @GetMapping("/student")
    public ResponseEntity<List<Session>> getStudentSessions(
            Authentication authentication) {

        boolean isStudent = authentication.getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_STUDENT"));

        if (!isStudent) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(
                sessionService.getStudentSessions(
                        authentication.getName()));
    }

    // Mentor updates their own session status
    @PatchMapping("/{id}/status")
    public ResponseEntity<Session> updateSessionStatus(
            @PathVariable Long id,
            @RequestParam SessionStatus status,
            Authentication authentication) {

        boolean isMentor = authentication.getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_MENTOR"));

        if (!isMentor) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Session updatedSession =
                sessionService.updateSessionStatus(
                        id,
                        status,
                        authentication.getName());

        return ResponseEntity.ok(updatedSession);
    }
    @PostMapping("/{roomId}/end")
    public ResponseEntity<Session> endMeeting(
            @PathVariable String roomId,
            Authentication authentication) {

        boolean isMentor = authentication.getAuthorities()
                .stream()
                .anyMatch(a ->
                        a.getAuthority().equals("ROLE_MENTOR"));

        if (!isMentor) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Session completedSession = sessionService.endMeeting(
                roomId,
                authentication.getName());

        return ResponseEntity.ok(completedSession);
    }
}