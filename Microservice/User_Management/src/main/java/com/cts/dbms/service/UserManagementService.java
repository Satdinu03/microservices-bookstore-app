package com.cts.dbms.service;

import com.cts.dbms.dto.*;
import com.cts.dbms.entity.UserManagement;
import com.cts.dbms.enums.Role;
import com.cts.dbms.repository.UserManagementRepository;
import com.cts.dbms.client.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.stream.Collectors;
import java.util.Objects;

@Service("userManagementService")
@RequiredArgsConstructor
@Slf4j
public class UserManagementService implements UserDetailsService {

	private final UserManagementRepository repo;
	private final PasswordEncoder passwordEncoder;
	private final UserServiceClient userServiceClient;

	@Override
	public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
		UserManagement user = repo.findByEmail(email.toLowerCase())
				.orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
		Set<GrantedAuthority> auth = Set.of(new SimpleGrantedAuthority(user.getRole().name()));
		return new org.springframework.security.core.userdetails.User(user.getEmail(), user.getPasswordHash(), auth);
	}

	@Transactional
	public AccountResponse signupUser(UserSignupRequest request) {
		String email = request.getEmail().toLowerCase();
		if (repo.existsByEmail(email)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
		if (request.getPhoneNumber() != null && repo.existsByPhoneNumber(request.getPhoneNumber())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number already existed");
		}
		UserManagement saved = repo.save(UserManagement.builder()
				.fullName(request.getFullName())
				.email(email)
				.passwordHash(passwordEncoder.encode(request.getPassword()))
				.phoneNumber(request.getPhoneNumber())
				.role(Role.USER)
				.build());
		
		// Create corresponding UserService record
		try {
			UserServiceRequest userServiceReq = UserServiceRequest.builder()
					.userId(saved.getId())
					.address("")
					.city("")
					.state("")
					.zip("")
					.landmark("")
					.build();
			log.info("Creating UserService record for user ID: {}", saved.getId());
			UserServiceResponse userServiceResp = userServiceClient.createUser(userServiceReq);
			log.info("UserService record created with ID: {}", userServiceResp.getId());
			saved.setInfoId(userServiceResp.getId());
			saved = repo.save(saved);
			log.info("Updated UserManagement with infoId: {}", userServiceResp.getId());
		} catch (Exception e) {
			log.error("Failed to create UserService record for user {}: {}", saved.getId(), e.getMessage(), e);
		}
		
		return map(saved);
	}

	@Transactional
	public AccountResponse signupAdmin(AdminSignupRequest request) {
		String email = request.getEmail().toLowerCase();
		if (repo.existsByEmail(email)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
		if (request.getPhoneNumber() != null && repo.existsByPhoneNumber(request.getPhoneNumber())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number already existed");
		}
		UserManagement saved = repo.save(UserManagement.builder()
				.fullName(request.getFullName())
				.email(email)
				.passwordHash(passwordEncoder.encode(request.getPassword()))
				.phoneNumber(request.getPhoneNumber())
				.role(Role.ADMIN)
				.build());
		return map(saved);
	}

	public AccountResponse loginUser(LoginRequest request) {
		UserManagement user = repo.findByEmail(request.getEmail().toLowerCase())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
		if (!user.getRole().equals(Role.USER)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Users only endpoint");
		if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
		return map(user);
	}

	public AccountResponse loginAdmin(LoginRequest request) {
		UserManagement admin = repo.findByEmail(request.getEmail().toLowerCase())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
		if (!admin.getRole().equals(Role.ADMIN)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admins only endpoint");
		if (!passwordEncoder.matches(request.getPassword(), admin.getPasswordHash())) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
		return map(admin);
	}

	public List<AccountResponse> getAllByRole(Role role) {
		return repo.findByRole(role).stream().map(this::map).collect(Collectors.toList());
	}

	public List<AccountResponse> getByNameAndRole(String name, Role role) {
		return repo.findByFullNameContainingIgnoreCaseAndRole(name, role).stream().map(this::map).collect(Collectors.toList());
	}

	public AccountResponse getUserById(Long id) {
		UserManagement current = me();
		if (!current.getRole().equals(Role.ADMIN) && !current.getId().equals(id))
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own user account");
		UserManagement user = repo.findById(id).filter(u -> u.getRole().equals(Role.USER))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
		return map(user);
	}

	public AccountResponse getAdminById(Long id) {
		ensureAdmin();
		UserManagement admin = repo.findById(id).filter(u -> u.getRole().equals(Role.ADMIN))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
		return map(admin);
	}

	public AccountResponse getUserByEmail(String email) {
		UserManagement current = me();
		UserManagement user = repo.findByEmail(email.toLowerCase()).filter(u -> u.getRole().equals(Role.USER))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
		if (!current.getRole().equals(Role.ADMIN) && !current.getId().equals(user.getId()))
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own user account");
		return map(user);
	}

	public AccountResponse getAdminByEmail(String email) {
		ensureAdmin();
		UserManagement admin = repo.findByEmail(email.toLowerCase()).filter(u -> u.getRole().equals(Role.ADMIN))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
		return map(admin);
	}

	@Transactional
	public AccountResponse updateUser(Long id, UserUpdateRequest req) {
		UserManagement current = me();
		UserManagement user = repo.findById(id).filter(u -> u.getRole().equals(Role.USER))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
		if (!current.getRole().equals(Role.ADMIN) && !current.getId().equals(id))
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only update your own user account");
		if (req.getFullName() != null) user.setFullName(req.getFullName());
		if (req.getPhoneNumber() != null) {
			// Only check for conflicts if the phone number is actually changing
			boolean phoneNumberChanged = !Objects.equals(req.getPhoneNumber(), user.getPhoneNumber());
			if (phoneNumberChanged && repo.existsByPhoneNumber(req.getPhoneNumber())) {
				throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number already exists");
			}
			user.setPhoneNumber(req.getPhoneNumber());
		}
		if (req.getPassword() != null) user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
		if (req.getInfoId() != null) user.setInfoId(req.getInfoId());
		return map(repo.save(user));
	}

	@Transactional
	public AccountResponse updateAdmin(Long id, AdminUpdateRequest req) {
		ensureAdmin();
		UserManagement admin = repo.findById(id).filter(u -> u.getRole().equals(Role.ADMIN))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
		if (req.getFullName() != null) admin.setFullName(req.getFullName());
		if (req.getPhoneNumber() != null) {
			// Only check for conflicts if the phone number is actually changing
			boolean phoneNumberChanged = !Objects.equals(req.getPhoneNumber(), admin.getPhoneNumber());
			if (phoneNumberChanged && repo.existsByPhoneNumber(req.getPhoneNumber())) {
				throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number already existed");
			}
			admin.setPhoneNumber(req.getPhoneNumber());
		}
		if (req.getPassword() != null) admin.setPasswordHash(passwordEncoder.encode(req.getPassword()));
		if (req.getInfoId() != null) admin.setInfoId(req.getInfoId());
		return map(repo.save(admin));
	}

	@Transactional
	public void deleteUser(Long id) {
		UserManagement current = me();
		UserManagement user = repo.findById(id).filter(u -> u.getRole().equals(Role.USER))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
		if (!current.getRole().equals(Role.ADMIN) && !current.getId().equals(id))
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete your own user account");
		
		// Delete corresponding UserService record
		if (user.getInfoId() != null) {
			try {
				userServiceClient.deleteUser(user.getInfoId());
			} catch (Exception e) {
				log.warn("Failed to delete UserService record {}: {}", user.getInfoId(), e.getMessage());
			}
		}
		
		repo.delete(user);
	}

	@Transactional
	public void deleteAdmin(Long id) {
		ensureAdmin();
		UserManagement admin = repo.findById(id).filter(u -> u.getRole().equals(Role.ADMIN))
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
		
		// Delete corresponding UserService record
		if (admin.getInfoId() != null) {
			try {
				userServiceClient.deleteUser(admin.getInfoId());
			} catch (Exception e) {
				log.warn("Failed to delete UserService record {}: {}", admin.getInfoId(), e.getMessage());
			}
		}
		
		repo.delete(admin);
	}

	private UserManagement me() {
		Authentication a = SecurityContextHolder.getContext().getAuthentication();
		if (a == null || !a.isAuthenticated()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
		String email = (a.getPrincipal() instanceof UserDetails ud) ? ud.getUsername() : a.getName();
		return repo.findByEmail(email.toLowerCase()).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid session user"));
	}

	private void ensureAdmin() {
		if (!me().getRole().equals(Role.ADMIN)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admins only");
	}

	@Transactional
	public void resetPassword(ForgotPasswordRequest request) {
		String email = request.getEmail().toLowerCase();
		UserManagement user = repo.findByEmail(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
		
		if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Current password is incorrect");
		}
		
		if (!request.getNewPassword().equals(request.getConfirmPassword())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New passwords do not match");
		}
		
		user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
		repo.save(user);
	}

	private AccountResponse map(UserManagement u) {
		return AccountResponse.builder()
				.id(u.getId())
				.fullName(u.getFullName())
				.email(u.getEmail())
				.phoneNumber(u.getPhoneNumber())
				.role(u.getRole())
				.infoId(u.getInfoId())
				.build();
	}
}