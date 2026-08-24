package uk.ac.rhul.group26.restaurant_menu_management.service;

import org.springframework.stereotype.Service;

import uk.ac.rhul.group26.restaurant_menu_management.model.KitchenStaff;
import uk.ac.rhul.group26.restaurant_menu_management.model.Waiter;

@Service
public class NotificationService {
    
    public void sendToWaiter(Waiter waiter, String message) {

        System.out.println("Notification has been sent to the waiter " + waiter + " : " + message);
    }
    
    public void sendToKitchenStaff(KitchenStaff kitchenStaff, String message) {

        System.out.println("Notification has been sent to the kitchen staff " + kitchenStaff + " : " + message);
    }
} 