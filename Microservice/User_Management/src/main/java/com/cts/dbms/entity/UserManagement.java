package com.cts.dbms.entity;

import com.cts.dbms.enums.Role;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_management")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserManagement {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "full_name", nullable = false)
	private String fullName;

	@Column(nullable = false, unique = true)
	private String email;

	@Column(name = "password_hash", nullable = false)
	private String passwordHash;

	@Column(name = "phone_number", unique = true)
	private String phoneNumber; // nullable but unique

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private Role role;

	@Column(name = "info_id")
	private Long infoId; // nullable, external Address MS id
}