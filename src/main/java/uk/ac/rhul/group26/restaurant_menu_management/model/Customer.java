package uk.ac.rhul.group26.restaurant_menu_management.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

/**
 * Customer class for customers using the web program.
 */
@Entity
@DiscriminatorValue("ROLE_CUSTOMER")
public class Customer extends User {
    
    /**
     * Default constructor.
     */
    public Customer() {
        super();
        setRole(Role.ROLE_CUSTOMER);
    }

    /**
     * Constructor.
     * 
     * @param username The username for the Customer
     * @param password The password for the Customer
     * @param email The email for the Customer
     */
    public Customer(String username, String password, String email) {
        super(username, password, email, Role.ROLE_CUSTOMER);
    }
    
} 