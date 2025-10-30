package com.cts.dbms.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Value;

@Value
public class ForgotPasswordRequest {
	@NotBlank
	@Email
	String email;
	
	@NotBlank
	String currentPassword;
	
	@NotBlank
	String newPassword;
	
	@NotBlank
	String confirmPassword;
}