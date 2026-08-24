package uk.ac.rhul.group26.restaurant_menu_management;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the Spring Boot application.
 */
@SpringBootApplication
public class RestaurantMenuManagementApplication {

  public static void main(String[] args) {
    System.out.println("===Apllication is being started!===");
    SpringApplication.run(RestaurantMenuManagementApplication.class, args);
    System.out.println("===Application has started====");
  }

}
