package com.cts.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "user-management", url = "${user.management.url:lb://user-management}")
public interface UserManagementClient {

    @GetMapping("/api/users/{id}")
    UserManagementResponse getUserById(@PathVariable("id") Long id);

    @PutMapping("/api/users/{id}/info")
    void updateUserInfoId(@PathVariable("id") Long id, @RequestParam("infoId") Long infoId);
}