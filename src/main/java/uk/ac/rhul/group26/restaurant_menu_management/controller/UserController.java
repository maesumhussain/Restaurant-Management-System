package uk.ac.rhul.group26.restaurant_menu_management.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import jakarta.validation.Valid;
import uk.ac.rhul.group26.restaurant_menu_management.model.User;
import uk.ac.rhul.group26.restaurant_menu_management.dto.UserDto;
import uk.ac.rhul.group26.restaurant_menu_management.dto.LoginResponseDto;
import uk.ac.rhul.group26.restaurant_menu_management.service.UserService;

@RestController
public class UserController {
    private static final Logger logger = LoggerFactory.getLogger(UserController.class);
    
    @Autowired
    private UserService userService;

    @PostMapping("/api/user/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody UserDto data, BindingResult result) {
        
        if (result.hasErrors()) {
            return ResponseEntity.badRequest().body(result.getAllErrors());
        }
        
        try {
            User user = userService.registration(data);
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/api/user/login")
    public ResponseEntity<?> userLogin(@Valid @RequestBody UserDto userData, BindingResult result) {
        if (result.hasErrors()) {
            return ResponseEntity.badRequest().body(result.getAllErrors());
        }

        try {
            LoginResponseDto response = userService.login(userData);
            return ResponseEntity.ok(response);
        } catch (Exception error) {
            return ResponseEntity.badRequest().body(error.getMessage());
        }
    }
    
   
    @GetMapping("/api/users/{userId}")
    public ResponseEntity<?> getUserById(@PathVariable Long userId) {
        logger.info("Fetching user with ID: {}", userId);
        try {
            User user = userService.getUserById(userId);
            if (user == null) {
                logger.warn("User not found with ID: {}", userId);
                return ResponseEntity.notFound().build();
            }
            logger.info("User found: {}", user.getUsername());
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            logger.error("Error fetching user with ID: {}", userId, e);
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}