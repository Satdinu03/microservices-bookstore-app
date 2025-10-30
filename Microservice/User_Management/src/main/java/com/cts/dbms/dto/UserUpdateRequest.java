package com.cts.dbms.dto;

import jakarta.validation.constraints.Size;
import lombok.Value;

@Value
public class UserUpdateRequest {
	String fullName;
	String phoneNumber;
	@Size(min = 6, message = "Password must be at least 6 characters")
	String password;
	Long infoId;
}