package uk.ac.rhul.group26.restaurant_menu_management.exception;

public class NotificationFailureException extends Exception {
    
    public NotificationFailureException(String message) {
        super(message);
    }
    
    public NotificationFailureException(String message, Throwable cause) {
        super(message, cause);
    }
}
