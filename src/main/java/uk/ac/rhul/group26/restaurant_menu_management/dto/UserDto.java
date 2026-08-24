package uk.ac.rhul.group26.restaurant_menu_management.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UserDto {
    
    @Size(min = 3,max =20, message = "Username must be between 3 and 20 characters")
    @NotBlank
    String username;

    @NotBlank(message = "Password cannot be blank.")
    @Size(min=8,max=20,message = "Password is not string enough")
    String password;
    
    String email;

    
    public UserDto(){

    }

    public UserDto( String username, String password, String email){
        this.username = username;
        this.password = password;
        this.email=email;

    }

    public UserDto(String username,String password){
        this.username = username;
        this.password = password;
        this.email=null;
    }



    public String getUsername(){
        return this.username;
    }

    public String getPassword(){
        return this.password;
    }

    public String getEmail(){
        return this.email;
    }


}
