package uk.ac.rhul.group26.restaurant_menu_management.service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import uk.ac.rhul.group26.restaurant_menu_management.repository.UserRepository;
import uk.ac.rhul.group26.restaurant_menu_management.dto.LoginResponseDto;
import uk.ac.rhul.group26.restaurant_menu_management.dto.UserDto;
import uk.ac.rhul.group26.restaurant_menu_management.model.Customer;
import uk.ac.rhul.group26.restaurant_menu_management.model.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import uk.ac.rhul.group26.restaurant_menu_management.security.JwtUtil;

@Service
public class UserService {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private PasswordEncoder encoder;

    public UserService(){

    }

    public Boolean userCheck(String username, String password){
        
        User userDetails = userRepo.findByUsername(username);

        if (userDetails == null || !encoder.matches(password, userDetails.getPassword())){
            return false;
        }

        return true;
    }

    public LoginResponseDto login(UserDto data){
        
        String username = data.getUsername();

        if(!userRepo.existsByUsername(username)){
            throw new RuntimeException("The user does not exist!");
        }

        String password = data.getPassword();

        Boolean check = userCheck(username, password);

        if(!check){
            throw new RuntimeException("The password was incorrect!");
        }
        
        User user = userRepo.findByUsername(username);
        String role = user.getRole().toString();
        
        String token = jwtUtil.generateToken(username);
        
        return new LoginResponseDto(token, role);
    }

    public User registration(UserDto data){
        
        String username = data.getUsername();
  
        if(userRepo.existsByUsername(username)){
            throw new RuntimeException("User already exist");
        }

        String password = data.getPassword();
        String email = data.getEmail();

        Boolean isCorrect = correctEmail(email);
        if (!isCorrect){
            throw new RuntimeException("The email is not correct");
        }
        
        Boolean isStrong = strongPassword(password);
        if(!isStrong){
            throw new RuntimeException("Password is too weak");
        }

        String passwordHashed = encoder.encode(password);

        Customer user = new Customer(username, passwordHashed, email);
        
        user = userRepo.save(user);
        
        return user;
    }
    
    public Boolean strongPassword(String password){

        Boolean isStrong = password.matches("^(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=\\S+$).{8,}$");
        return isStrong;
    }

    public Boolean correctEmail(String email){
        return email.matches("^[A-Za-z0-9+_.-]+@(.+)$");
    }

    public Long getUserIdByUsername(String username) {
        User user = userRepo.findByUsername(username);
        if (user == null) {
            throw new RuntimeException("User not found with username: " + username);
        }
        return user.getId();
    }
    

    public User getUserById(Long userId) {
        return userRepo.findById(userId).orElse(null);
    }
}