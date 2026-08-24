package uk.ac.rhul.group26.restaurant_menu_management.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uk.ac.rhul.group26.restaurant_menu_management.model.Waiter;
import uk.ac.rhul.group26.restaurant_menu_management.model.User;
import uk.ac.rhul.group26.restaurant_menu_management.exception.InvalidInputException;
import uk.ac.rhul.group26.restaurant_menu_management.repository.UserRepository;

@Service
public class WaiterService {

    @Autowired
    private UserRepository userRepository;

    /**
     * Finds a waiter by their ID.
     * @param id The ID of the waiter to find.
     * @return The waiter if found.
     * @throws InvalidInputException If no waiter is found with the given ID.
     */
    public Waiter findById(Long id) throws InvalidInputException {
        User user = userRepository.findById(id)
                               .orElseThrow(() -> new InvalidInputException("Waiter not found with ID: " + id));
        if (user.getRole() != User.Role.ROLE_WAITER) {
            throw new InvalidInputException("User with ID " + id + " is not a waiter");
        }
        return (Waiter) user;
    }

    /**
     * Finds a waiter by their username.
     * @param username The username of the waiter to find.
     * @return The waiter if found.
     * @throws InvalidInputException If no waiter is found with the given username.
     */
    public Waiter findByUsername(String username) throws InvalidInputException {
        User user = userRepository.findByUsername(username);
        if (user == null || user.getRole() != User.Role.ROLE_WAITER) {
            throw new InvalidInputException("Waiter not found with username: " + username);
        }
        return (Waiter) user;
    }

    /**
     * Saves updates to a waiter's details in the database.
     * @param waiter The waiter to save.
     * @return The saved waiter.
     */
    public Waiter save(Waiter waiter) {
        return (Waiter) userRepository.save(waiter);
    }
}
