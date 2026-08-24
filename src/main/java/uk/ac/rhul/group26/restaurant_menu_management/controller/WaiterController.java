package uk.ac.rhul.group26.restaurant_menu_management.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;

import uk.ac.rhul.group26.restaurant_menu_management.model.Order;
import uk.ac.rhul.group26.restaurant_menu_management.model.Waiter;
import uk.ac.rhul.group26.restaurant_menu_management.model.OrderStatus;
import uk.ac.rhul.group26.restaurant_menu_management.service.OrderService;
import uk.ac.rhul.group26.restaurant_menu_management.service.WaiterService;
import uk.ac.rhul.group26.restaurant_menu_management.exception.InvalidOrderStatusException;
import uk.ac.rhul.group26.restaurant_menu_management.exception.KitchenStaffNotNotifiedException;

@RestController
@RequestMapping("/api/waiters")
public class WaiterController {

    @Autowired
    private WaiterService waiterService;

    @Autowired
    private OrderService orderService;

    /**
     * Endpoint to confirm an order by a waiter
     * @param waiterId the ID of the waiter
     * @param orderId the ID of the order to confirm
     * @return ResponseEntity with status
     */
    @PostMapping("/{waiterId}/confirmOrder/{orderId}")
    public ResponseEntity<String> confirmOrder(@PathVariable Long waiterId, @PathVariable Long orderId) {
        try {
            Waiter waiter = waiterService.findById(waiterId);
            Optional<Order> orderOpt = orderService.getOrderById(orderId);
            if (orderOpt.isEmpty()) {
                throw new InvalidOrderStatusException("Order not found");
            }
            Order order = orderOpt.get();
            waiter.confirmOrder(order);
            orderService.save(order); 
            return ResponseEntity.ok("Order confirmed successfully by waiter " + waiter.getUsername());
        } catch (InvalidOrderStatusException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Internal server error");
        }
    }

    /**
     * Endpoint to update the status of an order
     * @param waiterId the ID of the waiter
     * @param orderId the ID of the order to update
     * @param status the new status of the order
     * @return ResponseEntity with status
     */
    @PatchMapping("/{waiterId}/updateOrderStatus/{orderId}")
    public ResponseEntity<String> updateOrderStatus(@PathVariable Long waiterId, @PathVariable Long orderId, @RequestParam String status) {
        try {
            Waiter waiter = waiterService.findById(waiterId);
            Optional<Order> orderOpt = orderService.getOrderById(orderId);
            if (orderOpt.isEmpty()) {
                throw new InvalidOrderStatusException("Order not found");
            }
            Order order = orderOpt.get();
            order.setStatus(OrderStatus.valueOf(status.toUpperCase()));
            orderService.save(order);
            return ResponseEntity.ok("Order status updated to " + status + " by waiter " + waiter.getUsername());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Error: Invalid order status");
        } catch (InvalidOrderStatusException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Internal server error");
        }       
    }

    @PostMapping("/{waiterId}/notifyKitchen/{orderId}")
    public ResponseEntity<String> notifyKitchen(@PathVariable Long waiterId, @PathVariable Long orderId) {
        try {
            Waiter waiter = waiterService.findById(waiterId);
            Optional<Order> orderOpt = orderService.getOrderById(orderId);
            if (orderOpt.isEmpty()) {
                throw new InvalidOrderStatusException("Order not found");
            }
            Order order = orderOpt.get();
            waiter.notifyKitchen(order);
            return ResponseEntity.ok("Kitchen has been notified about order " + order.getId() + " by waiter " + waiter.getUsername());
        } catch (KitchenStaffNotNotifiedException | InvalidOrderStatusException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Internal server error");
        }
    }

    @DeleteMapping("/{waiterId}/cancelOrder/{orderId}")
    public ResponseEntity<String> cancelOrder(@PathVariable Long waiterId, @PathVariable Long orderId) {
        try {
            Waiter waiter = waiterService.findById(waiterId);
            Optional<Order> orderOpt = orderService.getOrderById(orderId);
            if (orderOpt.isEmpty()) {
                throw new InvalidOrderStatusException("Order not found");
            }
            Order order = orderOpt.get();
            order.setStatus(OrderStatus.CANCELLED);
            orderService.save(order);
            return ResponseEntity.ok("Order " + orderId + " has been cancelled by waiter " + waiter.getUsername());
        } catch (InvalidOrderStatusException e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Internal server error");
        }
    }
}
