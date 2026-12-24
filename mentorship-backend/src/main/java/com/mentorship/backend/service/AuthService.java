package com.mentorship.backend.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.mentorship.backend.security.JwtService;
import com.mentorship.backend.dto.RegisterRequest;
import com.mentorship.backend.entity.User;
import com.mentorship.backend.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // USER REGISTRATION
    public String registerUser(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            return "Email already registered!";
        }

        if (!"STUDENT".equals(request.getRole())
                && !"MENTOR".equals(request.getRole())) {
            return "Invalid role!";
        }

        User user = new User();
        user.setCreatedAt(java.time.LocalDateTime.now());

        // Basic account information
        user.setName(request.getName());
        user.setEmail(request.getEmail());

        // Never save the raw password
        user.setPassword(
                passwordEncoder.encode(request.getPassword()));

        user.setRole(request.getRole());

        // Common profile information
        user.setPhone(request.getPhone());
        user.setLinkedin(request.getLinkedin());

        // Student information
        user.setCollegeName(request.getCollegeName());
        user.setGithub(request.getGithub());

        // Mentor information
        user.setWorkingEmail(request.getWorkingEmail());
        user.setCompany(request.getCompany());
        user.setJobTitle(request.getJobTitle());
        user.setExperience(request.getExperience());
        user.setPortfolio(request.getPortfolio());
        user.setIntroduction(request.getIntroduction());
        user.setMentorReason(request.getMentorReason());

        // Mentor approval status
        if ("MENTOR".equals(request.getRole())) {
            user.setMentorStatus("PENDING");
        } else {
            user.setMentorStatus("NOT_APPLIED");
        }

        // Save all information in PostgreSQL
        userRepository.save(user);

        System.out.println("User saved: " + user.getEmail());

        return "Registration successful!";
    }

    // USER LOGIN
    public String login(String email, String password) {

        User user = userRepository.findByEmail(email);

        if (user == null) {
            return "Invalid email or password";
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            return "Invalid email or password";
        }

        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole()
        );

        System.out.println("JWT generated: " +
                (token != null && !token.isBlank()));

        return token;
    }
    public String getMentorStatus(String email) {

        User user = userRepository.findByEmail(email);

        if (user == null) {
            throw new IllegalArgumentException("User not found");
        }

        if (!"MENTOR".equals(user.getRole())) {
            throw new IllegalArgumentException(
                    "This account is not a mentor");
        }

        return user.getMentorStatus();
    }
}