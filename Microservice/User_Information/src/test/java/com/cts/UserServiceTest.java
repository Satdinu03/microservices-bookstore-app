package com.cts;

import com.cts.client.UserManagementClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserManagementClient userManagementClient;

    @InjectMocks
    private UserService userService;

    private User testUser;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUser_id(100L);
        testUser.setAddress("123 Test St");
        testUser.setCity("Test City");
        testUser.setState("Test State");
        testUser.setZip("12345");
        testUser.setLandmark("Test Landmark");
    }

    @Test
    void getAllUsers_ShouldReturnAllUsers() {
        List<User> users = Arrays.asList(testUser);
        when(userRepository.findAll()).thenReturn(users);

        List<User> result = userService.getAllUsers();

        assertEquals(1, result.size());
        assertEquals(testUser, result.get(0));
    }

    @Test
    void getUserById_ExistingUser_ShouldReturnUser() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        User result = userService.getUserById(1L);

        assertNotNull(result);
        assertEquals("123 Test St", result.getAddress());
    }

    @Test
    void getUserById_NonExistingUser_ShouldReturnNull() {
        when(userRepository.findById(1L)).thenReturn(Optional.empty());

        User result = userService.getUserById(1L);

        assertNull(result);
    }

    @Test
    void getUserByUserId_ShouldReturnUser() {
        when(userRepository.findByUserId(100L)).thenReturn(testUser);

        User result = userService.getUserByUserId(100L);

        assertEquals(testUser, result);
        assertEquals(100L, result.getUser_id());
    }

    @Test
    void saveUser_ValidUser_ShouldSaveSuccessfully() {
        when(userRepository.save(testUser)).thenReturn(testUser);

        User result = userService.saveUser(testUser);

        assertNotNull(result);
        assertEquals("123 Test St", result.getAddress());
        verify(userRepository).save(testUser);
        verify(userManagementClient).updateUserInfoId(100L, 1L);
    }

    @Test
    void saveUser_UserManagementClientFails_ShouldStillSaveUser() {
        when(userRepository.save(testUser)).thenReturn(testUser);
        doThrow(new RuntimeException("Service unavailable"))
                .when(userManagementClient).updateUserInfoId(100L, 1L);

        User result = userService.saveUser(testUser);

        assertNotNull(result);
        assertEquals("123 Test St", result.getAddress());
        verify(userRepository).save(testUser);
    }

    @Test
    void saveUser_NullUserId_ShouldNotCallUserManagementClient() {
        testUser.setUser_id(null);
        when(userRepository.save(testUser)).thenReturn(testUser);

        User result = userService.saveUser(testUser);

        assertNotNull(result);
        verify(userRepository).save(testUser);
        verify(userManagementClient, never()).updateUserInfoId(any(), any());
    }

    @Test
    void deleteUser_ExistingUser_ShouldDeleteSuccessfully() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        User result = userService.deleteUser(1L);

        assertNotNull(result);
        assertEquals(testUser, result);
        verify(userRepository).deleteById(1L);
    }

    @Test
    void deleteUser_NonExistingUser_ShouldReturnNull() {
        when(userRepository.findById(1L)).thenReturn(Optional.empty());

        User result = userService.deleteUser(1L);

        assertNull(result);
        verify(userRepository, never()).deleteById(anyLong());
    }

    @Test
    void getAllUsers_EmptyResult_ShouldReturnEmptyList() {
        when(userRepository.findAll()).thenReturn(Arrays.asList());

        List<User> result = userService.getAllUsers();

        assertTrue(result.isEmpty());
    }

    @Test
    void getUserByUserId_NullResult_ShouldReturnNull() {
        when(userRepository.findByUserId(100L)).thenReturn(null);

        User result = userService.getUserByUserId(100L);

        assertNull(result);
    }
}