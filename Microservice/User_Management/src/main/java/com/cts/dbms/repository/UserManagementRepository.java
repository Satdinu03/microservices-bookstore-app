package com.cts.dbms.repository;

import com.cts.dbms.entity.UserManagement;
import com.cts.dbms.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserManagementRepository extends JpaRepository<UserManagement, Long> {
	Optional<UserManagement> findByEmail(String email);
	boolean existsByEmail(String email);
	boolean existsByPhoneNumber(String phoneNumber);
	List<UserManagement> findByRole(Role role);
	List<UserManagement> findByFullNameContainingIgnoreCaseAndRole(String fullName, Role role);
}