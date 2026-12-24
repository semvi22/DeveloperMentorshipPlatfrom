package com.mentorship.backend.dto;

public record MentorProfileResponse(
    Long id,
    String name,
    String email,
    String company,
    String jobTitle,
    String experience,
    String portfolio,
    String linkedin,
    String introduction
) {}