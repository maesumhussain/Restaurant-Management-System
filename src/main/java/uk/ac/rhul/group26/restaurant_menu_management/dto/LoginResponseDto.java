package uk.ac.rhul.group26.restaurant_menu_management.dto;

public class LoginResponseDto {
    private String token;
    private String role;
    
    public LoginResponseDto(String token, String role) {
        this.token = token;
        this.role = role;
    }
    
    public String getToken() {
        return token;
    }
    
    public void setToken(String token) {
        this.token = token;
    }
    
    public String getRole() {
        return role;
    }
    
    public void setRole(String role) {
        this.role = role;
    }
}