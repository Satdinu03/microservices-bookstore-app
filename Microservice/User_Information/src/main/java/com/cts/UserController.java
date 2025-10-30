
package com.cts;

import com.cts.User;
import com.cts.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    @GetMapping("/by-user-id/{userId}")
    public User getUserByUserId(@PathVariable Long userId) {
        User user = userService.getUserByUserId(userId);
        if (user == null) {
            return new User(); // Return empty user instead of null
        }
        return user;
    }

    @PostMapping
    public User createUser(@RequestBody User user) {
        System.out.println("Creating user with data: " + user.toString());
        return userService.saveUser(user);
    }

    @PutMapping("/{id}")
    public User updateUser(@PathVariable("id") long id, @RequestBody User user) {
        user.setId(id);
        System.out.println("Updating user with ID: " + id + ", data: " + user.toString());
        return userService.saveUser(user);
    }

    @DeleteMapping("/{id}")
    public User deleteUser(@PathVariable Long id) {
       User user = userService.deleteUser(id);
        return user;
    }
}
