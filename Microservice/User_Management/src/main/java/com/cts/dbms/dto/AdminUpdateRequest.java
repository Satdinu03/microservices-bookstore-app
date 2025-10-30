package com.cts.dbms.dto;

import jakarta.validation.constraints.Size;
import lombok.Value;

@Value
public class AdminUpdateRequest {
	String fullName;
	String phoneNumber;
	@Size(min = 6, message = "Password must be at least 6 characters")
	String password;
	Long infoId;
}