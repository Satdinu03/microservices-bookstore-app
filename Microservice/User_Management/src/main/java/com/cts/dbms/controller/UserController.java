package com.cts.dbms.controller;

import com.cts.dbms.dto.*;
import com.cts.dbms.enums.Role;
import com.cts.dbms.service.UserManagementService;
import io.swagger.v3.oas.annotations.Hidden;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class UserController {

	private final UserManagementService service;

	@PostMapping("/user/signup")
	public ResponseEntity<AccountResponse> signupUser(@Valid @RequestBody UserSignupRequest request) {
		log.info("User signup: {}", request.getEmail());
		return new ResponseEntity<>(service.signupUser(request), HttpStatus.CREATED);
	}

	@PostMapping("/user/login")
	public ResponseEntity<AccountResponse> loginUser(@Valid @RequestBody LoginRequest request,
	                                                 HttpServletRequest httpRequest,
	                                                 HttpServletResponse httpResponse) {
		log.info("User login: {}", request.getEmail());
		AccountResponse loggedIn = service.loginUser(request);

		UsernamePasswordAuthenticationToken auth =
				new UsernamePasswordAuthenticationToken(
						request.getEmail(),
						request.getPassword(),
						Collections.singleton(new SimpleGrantedAuthority(loggedIn.getRole().name()))
				);
		SecurityContext context = SecurityContextHolder.createEmptyContext();
		context.setAuthentication(auth);
		SecurityContextHolder.setContext(context);

		HttpSession session = httpRequest.getSession(true);
		HttpSessionSecurityContextRepository repo = new HttpSessionSecurityContextRepository();
		repo.saveContext(context, httpRequest, httpResponse);

		return ResponseEntity.ok(loggedIn);
	}

	@GetMapping("/user/all")
	public ResponseEntity<List<AccountResponse>> getAllUsers() {
		return ResponseEntity.ok(service.getAllByRole(Role.USER));
	}

	@GetMapping("/user/{id}")
	public ResponseEntity<AccountResponse> getUserById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getUserById(id));
	}

	@GetMapping("/user/email/{email}")
	public ResponseEntity<AccountResponse> getUserByEmail(@PathVariable String email) {
		return ResponseEntity.ok(service.getUserByEmail(email));
	}

	@GetMapping("/user/name/{name}")
	public ResponseEntity<List<AccountResponse>> getUsersByName(@PathVariable String name) {
		return ResponseEntity.ok(service.getByNameAndRole(name, Role.USER));
	}

	@PutMapping("/user/{id}")
	public ResponseEntity<AccountResponse> updateUser(@PathVariable Long id, @Valid @RequestBody UserUpdateRequest request) {
		return ResponseEntity.ok(service.updateUser(id, request));
	}

	@PutMapping("/users/{id}/info")
	public ResponseEntity<Void> updateUserInfoId(@PathVariable Long id, @RequestParam Long infoId) {
		UserUpdateRequest request = new UserUpdateRequest(null, null, null, infoId);
		service.updateUser(id, request);
		return ResponseEntity.ok().build();
	}

	@DeleteMapping("/user/{id}")
	public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
		service.deleteUser(id);
		return ResponseEntity.noContent().build();
	}

	@PostMapping("/forgot-password")
	public ResponseEntity<String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
		log.info("Password reset request for email: {}", request.getEmail());
		try {
			service.resetPassword(request);
			return ResponseEntity.ok("Password updated successfully");
		} catch (Exception e) {
			log.error("Password reset failed: {}", e.getMessage());
			throw e;
		}
	}

	@Hidden
	@GetMapping("/test/user")
	public ResponseEntity<String> testUser() {
		return ResponseEntity.ok("User access granted.");
	}
}