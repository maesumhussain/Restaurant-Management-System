package uk.ac.rhul.group26.restaurant_menu_management.exception;

public class InvalidOrderStatusException extends Exception {
    public InvalidOrderStatusException(String message) {
        super(message);
    }
}