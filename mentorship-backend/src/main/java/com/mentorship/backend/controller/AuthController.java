package com.mentorship.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.mentorship.backend.dto.RegisterRequest;
import com.mentorship.backend.service.AuthService;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<String> registerUser(
            @RequestBody RegisterRequest request) {

        String result = authService.registerUser(request);

        if (result.equals("Email already registered!")
                || result.equals("Invalid role!")) {
            return ResponseEntity.badRequest().body(result);
        }

        return ResponseEntity.ok(result);
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(
            @RequestBody RegisterRequest request) {

        String result = authService.login(
                request.getEmail(),
                request.getPassword()
        );

        if (result.startsWith("Invalid")) {
            return ResponseEntity.status(401).body(result);
        }

        return ResponseEntity.ok()
                .contentType(MediaType.TEXT_PLAIN)
                .body(result);
    }

    // Get logged-in mentor's approval status
    @GetMapping("/mentor-status")
    public ResponseEntity<Map<String, String>> getMentorStatus(
            Authentication authentication) {

        String email = authentication.getName();

        String status = authService.getMentorStatus(email);

        return ResponseEntity.ok(
                Map.of("mentorStatus", status)
        );
    }
}