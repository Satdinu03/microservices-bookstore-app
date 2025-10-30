package com.cts.dbms.dto;

import com.cts.dbms.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AccountUpdateRequest {
    private String fullName;

    @Email
    private String email;

    @Size(min = 8, message = "Password must be at least 8 characters long")
    private String password; // Optional: Only update if provided

    @Pattern(regexp = "^\\+?[0-9. ()-]{7,25}$", message = "Invalid phone number format")
    private String phoneNumber;

    private Role role; // Only admin should be able to update roles
}