
package com.cts;

import com.cts.User;
import com.cts.UserRepository;
import com.cts.client.UserManagementClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@Service
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private UserManagementClient userManagementClient;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    public User getUserByUserId(Long userId) {
        return userRepository.findByUserId(userId);
    }

    public User saveUser(User user) {
        User saved = userRepository.save(user);
        
        // Update UserManagement with infoId
        if (user.getUser_id() != null) {
            try {
                userManagementClient.updateUserInfoId(user.getUser_id(), saved.getId());
            } catch (Exception e) {
                log.warn("Failed to update UserManagement infoId for user {}: {}", user.getUser_id(), e.getMessage());
            }
        }
        
        return saved;
    }

    public User deleteUser(Long id) {
        User user = userRepository.findById(id).orElse(null);
        if (user != null) {
            userRepository.deleteById(id);
        }
        return user;
    }
}
