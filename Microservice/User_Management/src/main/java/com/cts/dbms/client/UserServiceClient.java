package com.cts.dbms.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "user-service", url = "${user.service.url:http://localhost:9001}")
public interface UserServiceClient {

    @PostMapping("/users")
    UserServiceResponse createUser(@RequestBody UserServiceRequest request);

    @GetMapping("/users/{userId}")
    UserServiceResponse getUserById(@PathVariable("userId") Long userId);

    @PutMapping("/users/{userId}")
    UserServiceResponse updateUser(@PathVariable("userId") Long userId, @RequestBody UserServiceRequest request);

    @DeleteMapping("/users/{userId}")
    void deleteUser(@PathVariable("userId") Long userId);
}