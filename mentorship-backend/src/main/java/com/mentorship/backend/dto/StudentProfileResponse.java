package com.mentorship.backend.dto;

	public record StudentProfileResponse(
		    Long id,
		    String name,
		    String email,
		    String phone,
		    String collegeName,
		    String github,
		    String linkedin
		) {}


