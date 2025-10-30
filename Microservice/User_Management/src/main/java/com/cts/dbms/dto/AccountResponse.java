package com.cts.dbms.dto;

import com.cts.dbms.enums.Role;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AccountResponse {
	Long id;
	String fullName;
	String email;
	String phoneNumber;
	Role role;
	Long infoId;
}