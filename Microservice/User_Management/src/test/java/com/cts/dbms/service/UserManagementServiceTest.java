package com.cts.dbms.service;

import com.cts.dbms.client.UserServiceClient;
import com.cts.dbms.client.UserServiceRequest;
import com.cts.dbms.client.UserServiceResponse;
import com.cts.dbms.dto.*;
import com.cts.dbms.entity.UserManagement;
import com.cts.dbms.enums.Role;
import com.cts.dbms.repository.UserManagementRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserManagementServiceTest {

    @Mock
    private UserManagementRepository repo;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private UserServiceClient userServiceClient;

    @InjectMocks
    private UserManagementService userManagementService;

    private UserManagement testUser;
    private UserSignupRequest userSignupRequest;
    private AdminSignupRequest adminSignupRequest;
    private LoginRequest loginRequest;

    @BeforeEach
    void setUp() {
        testUser = UserManagement.builder()
                .id(1L)
                .fullName("Test User")
                .email("test@example.com")
                .passwordHash("hashedPassword")
                .phoneNumber("1234567890")
                .role(Role.USER)
                .infoId(1L)
                .build();

        userSignupRequest = new UserSignupRequest(
                "Test User",
                "test@example.com",
                "password123",
                "1234567890"
        );

        adminSignupRequest = new AdminSignupRequest(
                "Admin User",
                "admin@example.com",
                "password123",
                "0987654321"
        );

        loginRequest = new LoginRequest(
                "test@example.com",
                "password123"
        );
    }

    @Test
    void loadUserByUsername_ExistingUser_ShouldReturnUserDetails() {
        when(repo.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));

        UserDetails result = userManagementService.loadUserByUsername("test@example.com");

        assertNotNull(result);
        assertEquals("test@example.com", result.getUsername());
    }

    @Test
    void loadUserByUsername_NonExistingUser_ShouldThrowException() {
        when(repo.findByEmail("test@example.com")).thenReturn(Optional.empty());

        assertThrows(UsernameNotFoundException.class,
                () -> userManagementService.loadUserByUsername("test@example.com"));
    }

    @Test
    void signupUser_ValidRequest_ShouldCreateUser() {
        when(repo.existsByEmail("test@example.com")).thenReturn(false);
        when(repo.existsByPhoneNumber("1234567890")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("hashedPassword");
        when(repo.save(any(UserManagement.class))).thenReturn(testUser);
        when(userServiceClient.createUser(any(UserServiceRequest.class)))
                .thenReturn(UserServiceResponse.builder().id(1L).build());

        AccountResponse result = userManagementService.signupUser(userSignupRequest);

        assertNotNull(result);
        assertEquals("Test User", result.getFullName());
        verify(userServiceClient).createUser(any(UserServiceRequest.class));
    }

    @Test
    void signupUser_ExistingEmail_ShouldThrowException() {
        when(repo.existsByEmail("test@example.com")).thenReturn(true);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> userManagementService.signupUser(userSignupRequest));
        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
    }

    @Test
    void signupUser_ExistingPhoneNumber_ShouldThrowException() {
        when(repo.existsByEmail("test@example.com")).thenReturn(false);
        when(repo.existsByPhoneNumber("1234567890")).thenReturn(true);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> userManagementService.signupUser(userSignupRequest));
        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
    }

    @Test
    void signupAdmin_ValidRequest_ShouldCreateAdmin() {
        UserManagement admin = UserManagement.builder()
                .id(1L)
                .fullName("Admin User")
                .email("admin@example.com")
                .passwordHash("hashedPassword")
                .phoneNumber("0987654321")
                .role(Role.ADMIN)
                .build();

        when(repo.existsByEmail("admin@example.com")).thenReturn(false);
        when(repo.existsByPhoneNumber("0987654321")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("hashedPassword");
        when(repo.save(any(UserManagement.class))).thenReturn(admin);

        AccountResponse result = userManagementService.signupAdmin(adminSignupRequest);

        assertNotNull(result);
        assertEquals("Admin User", result.getFullName());
        assertEquals(Role.ADMIN, result.getRole());
    }

    @Test
    void loginUser_ValidCredentials_ShouldReturnAccount() {
        when(repo.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("password123", "hashedPassword")).thenReturn(true);

        AccountResponse result = userManagementService.loginUser(loginRequest);

        assertNotNull(result);
        assertEquals("Test User", result.getFullName());
    }

    @Test
    void loginUser_InvalidEmail_ShouldThrowException() {
        when(repo.findByEmail("test@example.com")).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> userManagementService.loginUser(loginRequest));
        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }

    @Test
    void loginUser_InvalidPassword_ShouldThrowException() {
        when(repo.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("password123", "hashedPassword")).thenReturn(false);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> userManagementService.loginUser(loginRequest));
        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }

    @Test
    void getAllByRole_ShouldReturnUsersByRole() {
        List<UserManagement> users = Arrays.asList(testUser);
        when(repo.findByRole(Role.USER)).thenReturn(users);

        List<AccountResponse> result = userManagementService.getAllByRole(Role.USER);

        assertEquals(1, result.size());
        assertEquals("Test User", result.get(0).getFullName());
    }

    @Test
    void getByNameAndRole_ShouldReturnFilteredUsers() {
        List<UserManagement> users = Arrays.asList(testUser);
        when(repo.findByFullNameContainingIgnoreCaseAndRole("Test", Role.USER)).thenReturn(users);

        List<AccountResponse> result = userManagementService.getByNameAndRole("Test", Role.USER);

        assertEquals(1, result.size());
        assertEquals("Test User", result.get(0).getFullName());
    }

    @Test
    void resetPassword_ValidRequest_ShouldUpdatePassword() {
        ForgotPasswordRequest request = new ForgotPasswordRequest(
                "test@example.com",
                "password123",
                "newPassword123",
                "newPassword123"
        );

        when(repo.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("password123", "hashedPassword")).thenReturn(true);
        when(passwordEncoder.encode("newPassword123")).thenReturn("newHashedPassword");

        assertDoesNotThrow(() -> userManagementService.resetPassword(request));
        verify(repo).save(testUser);
    }

    @Test
    void resetPassword_InvalidCurrentPassword_ShouldThrowException() {
        ForgotPasswordRequest request = new ForgotPasswordRequest(
                "test@example.com",
                "wrongPassword",
                "newPassword123",
                "newPassword123"
        );

        when(repo.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("wrongPassword", "hashedPassword")).thenReturn(false);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> userManagementService.resetPassword(request));
        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }

    @Test
    void resetPassword_PasswordMismatch_ShouldThrowException() {
        ForgotPasswordRequest request = new ForgotPasswordRequest(
                "test@example.com",
                "password123",
                "newPassword123",
                "differentPassword"
        );

        when(repo.findByEmail("test@example.com")).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches("password123", "hashedPassword")).thenReturn(true);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> userManagementService.resetPassword(request));
        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
    }
}