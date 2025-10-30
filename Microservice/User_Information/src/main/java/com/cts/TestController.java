package com.cts;

import com.cts.client.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/test")
public class TestController {

    @Autowired
    private UserManagementClient userManagementClient;

    @GetMapping("/user-management/{id}")
    public ResponseEntity<UserManagementResponse> testUserManagementIntegration(@PathVariable Long id) {
        UserManagementResponse response = userManagementClient.getUserById(id);
        return ResponseEntity.ok(response);
    }
}