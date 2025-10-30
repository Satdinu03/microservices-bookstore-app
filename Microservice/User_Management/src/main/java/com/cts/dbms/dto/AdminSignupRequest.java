package com.cts.dbms.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Value;

@Value
public class AdminSignupRequest {
	@NotBlank
	String fullName;

	@NotBlank
	@Email
	String email;

	@NotBlank
	@Size(min = 6, message = "Password must be at least 6 characters")
	String password;

	String phoneNumber; // optional
}