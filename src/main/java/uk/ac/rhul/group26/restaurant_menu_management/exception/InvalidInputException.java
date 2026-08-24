package uk.ac.rhul.group26.restaurant_menu_management.exception;

public class InvalidInputException extends Exception {
   
    private static final long serialVersionUID = 1L;
    
    /**
     * Construct will let us output detail message of the error.
     * 
     * @param message the details of the error.
     */

     public InvalidInputException(String message){
        super(message);
     }
}