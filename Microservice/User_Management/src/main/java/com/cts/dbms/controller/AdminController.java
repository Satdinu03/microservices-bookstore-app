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
public class AdminController {

	private final UserManagementService service;

	@PostMapping("/admin/signup")
	public ResponseEntity<AccountResponse> signupAdmin(@Valid @RequestBody AdminSignupRequest request) {
		log.info("Admin signup: {}", request.getEmail());
		return new ResponseEntity<>(service.signupAdmin(request), HttpStatus.CREATED);
	}

	@PostMapping("/admin/login")
	public ResponseEntity<AccountResponse> loginAdmin(@Valid @RequestBody LoginRequest request,
	                                                 HttpServletRequest httpRequest,
	                                                 HttpServletResponse httpResponse) {
		log.info("Admin login: {}", request.getEmail());
		AccountResponse loggedIn = service.loginAdmin(request);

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

	@GetMapping("/admin/all")
	public ResponseEntity<List<AccountResponse>> getAllAdmins() {
		return ResponseEntity.ok(service.getAllByRole(Role.ADMIN));
	}

	@GetMapping("/admin/{id}")
	public ResponseEntity<AccountResponse> getAdminById(@PathVariable Long id) {
		return ResponseEntity.ok(service.getAdminById(id));
	}

	@GetMapping("/admin/email/{email}")
	public ResponseEntity<AccountResponse> getAdminByEmail(@PathVariable String email) {
		return ResponseEntity.ok(service.getAdminByEmail(email));
	}

	@GetMapping("/admin/name/{name}")
	public ResponseEntity<List<AccountResponse>> getAdminsByName(@PathVariable String name) {
		return ResponseEntity.ok(service.getByNameAndRole(name, Role.ADMIN));
	}

	@PutMapping("/admin/{id}")
	public ResponseEntity<AccountResponse> updateAdmin(@PathVariable Long id, @Valid @RequestBody AdminUpdateRequest request) {
		return ResponseEntity.ok(service.updateAdmin(id, request));
	}

	@DeleteMapping("/admin/{id}")
	public ResponseEntity<Void> deleteAdmin(@PathVariable Long id) {
		service.deleteAdmin(id);
		return ResponseEntity.noContent().build();
	}

	@Hidden
	@GetMapping("/test/admin")
	public ResponseEntity<String> testAdmin() {
		return ResponseEntity.ok("Admin access granted.");
	}
}