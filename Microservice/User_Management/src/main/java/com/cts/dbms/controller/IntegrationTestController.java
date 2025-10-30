package com.cts.dbms.controller;

import com.cts.dbms.client.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class IntegrationTestController {

    private final UserServiceClient userServiceClient;

    @PostMapping("/user-service")
    public ResponseEntity<UserServiceResponse> testUserServiceIntegration(@RequestBody UserServiceRequest request) {
        UserServiceResponse response = userServiceClient.createUser(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/user-service/{id}")
    public ResponseEntity<UserServiceResponse> testGetUserService(@PathVariable Long id) {
        UserServiceResponse response = userServiceClient.getUserById(id);
        return ResponseEntity.ok(response);
    }
}