package uk.ac.rhul.group26.restaurant_menu_management.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uk.ac.rhul.group26.restaurant_menu_management.security.JwtUtil;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping("/check-token")
    public ResponseEntity<?> checkToken(@RequestHeader("Authorization") String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                // Validate the token
                String username = jwtUtil.getUsernameFromToken(token);
                if (jwtUtil.validateToken(token, username)) {
                    return ResponseEntity.ok().build();
                }
            } catch (Exception e) {
                // Token is invalid or expired
                return ResponseEntity.status(401).build();
            }
        }
        return ResponseEntity.status(401).build();
    }
} 