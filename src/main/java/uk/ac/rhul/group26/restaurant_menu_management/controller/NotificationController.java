package uk.ac.rhul.group26.restaurant_menu_management.controller;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import uk.ac.rhul.group26.restaurant_menu_management.model.KitchenStaff;
import uk.ac.rhul.group26.restaurant_menu_management.model.Notification;
import uk.ac.rhul.group26.restaurant_menu_management.model.Waiter;
import uk.ac.rhul.group26.restaurant_menu_management.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private static List<Notification> kitchenNotifications = new CopyOnWriteArrayList<>();
    private static List<Notification> waiterNotifications = new CopyOnWriteArrayList<>();
    private static AtomicLong notificationIdCounter = new AtomicLong(1);
    
    @Autowired
    private NotificationService notificationService;

    @PostMapping("/waiter")
    public ResponseEntity<Notification> sendToWaiter(@RequestBody Notification notification) {
        try {
            // Assign an ID to the notification
            notification.setId(notificationIdCounter.getAndIncrement());
            waiterNotifications.add(notification);
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @GetMapping("/waiter")
    public ResponseEntity<List<Notification>> getWaiterNotifications() {
        List<Notification> sortedNotifications = new ArrayList<>(waiterNotifications);
        Collections.sort(sortedNotifications, (a, b) -> b.getTimestamp().compareTo(a.getTimestamp()));
        
        return ResponseEntity.ok(sortedNotifications);
    }
    
    @GetMapping("/waiter/unread")
    public ResponseEntity<Integer> getUnreadWaiterNotificationsCount() {
        long count = waiterNotifications.stream()
                .filter(n -> !n.isRead())
                .count();
        
        return ResponseEntity.ok((int)count);
    }
    
    @PutMapping("/waiter/{id}/read")
    public ResponseEntity<Notification> markWaiterNotificationAsRead(@PathVariable("id") Long id) {
        for (Notification notification : waiterNotifications) {
            if (notification.getId() != null && notification.getId().equals(id)) {
                notification.setRead(true);
                return ResponseEntity.ok(notification);
            }
        }
        
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/kitchen")
    public ResponseEntity<Notification> sendToKitchenStaff(@RequestBody Notification notification) {
        try {
            // Assign an ID to the notification
            notification.setId(notificationIdCounter.getAndIncrement());
            kitchenNotifications.add(notification);
            return ResponseEntity.ok(notification);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    @GetMapping("/kitchen")
    public ResponseEntity<List<Notification>> getKitchenNotifications() {
        List<Notification> sortedNotifications = new ArrayList<>(kitchenNotifications);
        Collections.sort(sortedNotifications, (a, b) -> b.getTimestamp().compareTo(a.getTimestamp()));
        
        return ResponseEntity.ok(sortedNotifications);
    }
    
    @GetMapping("/kitchen/unread")
    public ResponseEntity<Integer> getUnreadKitchenNotificationsCount() {
        long count = kitchenNotifications.stream()
                .filter(n -> !n.isRead())
                .count();
        
        return ResponseEntity.ok((int)count);
    }
    
    @PutMapping("/kitchen/{id}/read")
    public ResponseEntity<Notification> markKitchenNotificationAsRead(@PathVariable("id") Long id) {
        for (Notification notification : kitchenNotifications) {
            if (notification.getId() != null && notification.getId().equals(id)) {
                notification.setRead(true);
                return ResponseEntity.ok(notification);
            }
        }
        
        return ResponseEntity.notFound().build();
    }
}