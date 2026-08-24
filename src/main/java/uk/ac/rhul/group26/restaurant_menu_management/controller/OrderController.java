package uk.ac.rhul.group26.restaurant_menu_management.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import uk.ac.rhul.group26.restaurant_menu_management.dto.OrderDTO;
import uk.ac.rhul.group26.restaurant_menu_management.dto.OrderPaidUpdateDTO;
import uk.ac.rhul.group26.restaurant_menu_management.dto.OrderStatusUpdateDTO;
import uk.ac.rhul.group26.restaurant_menu_management.model.Order;
import uk.ac.rhul.group26.restaurant_menu_management.model.OrderItem;
import uk.ac.rhul.group26.restaurant_menu_management.model.OrderStatus;
import uk.ac.rhul.group26.restaurant_menu_management.service.OrderService;
import uk.ac.rhul.group26.restaurant_menu_management.service.UserService;
import java.util.logging.Logger;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(originPatterns = "http://localhost:8080", allowedHeaders = "*", allowCredentials = "true")
public class OrderController {
    private static final Logger logger = Logger.getLogger(OrderController.class.getName());

    @Autowired
    private OrderService orderService;
    
    @Autowired
    private UserService userService;

    @PostMapping
    public ResponseEntity<Order> createOrder(@RequestBody OrderDTO orderDTO) {
        try {
            logger.info("=== START: Order Creation Process ===");
            logger.info("Received order request: " + orderDTO);
            
            // Authentication and user retrieval
            logger.info("Getting authentication context");
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String username = auth.getName();
            logger.info("Authenticated user: " + username);
            
            logger.info("Retrieving customer ID for username: " + username);
            Long customerId = userService.getUserIdByUsername(username);
            logger.info("Retrieved customer ID: " + customerId);
            
            // Order initialization
            logger.info("Initializing new order object");
            Order order = new Order();
            order.setCustomerId(customerId);
            order.setTableNumber(orderDTO.getTableNumber());
            order.setStatus(OrderStatus.PENDING);
            order.setPaid(orderDTO.isPaid() != null ? orderDTO.isPaid() : false);
            logger.info("Order initialized: " + order);
            
            // Order items validation and processing
            if (orderDTO.getOrderItems() == null || orderDTO.getOrderItems().isEmpty()) {
                logger.warning("Order has no items - rejecting order");
                return ResponseEntity.badRequest().build();
            }
            
            logger.info("Processing " + orderDTO.getOrderItems().size() + " order items");
            
            // Order items conversion
            logger.info("Converting order item DTOs to entities");
            List<OrderItem> orderItems = orderDTO.getOrderItems().stream()
                .map(itemDTO -> {
                    OrderItem item = new OrderItem();
                    item.setOrder(order);
                    item.setMenuItemId(itemDTO.getMenuItemId());
                    item.setQuantity(itemDTO.getQuantity());
                    item.setTotalPrice(0.0);
                    logger.info("Created order item: MenuItem ID=" + itemDTO.getMenuItemId() 
                                + ", Quantity=" + itemDTO.getQuantity()
                                + ", Name=" + itemDTO.getMenuItemName());
                    return item;
                })
                .collect(Collectors.toList());
            
            order.setOrderItems(orderItems);
            logger.info("Set " + orderItems.size() + " items to the order");
            
            // Save order
            logger.info("Calling orderService to save order");
            Order savedOrder = orderService.createOrder(order);
            logger.info("Order saved successfully with ID: " + savedOrder.getId());
            logger.info("=== END: Order Creation Process ===");
            
            return ResponseEntity.ok(savedOrder);
        } catch (Exception e) {
            logger.severe("Error creating order: " + e.getMessage());
            logger.severe("Stack trace: ");
            e.printStackTrace(); 
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        try {
            logger.info("=== START: Get All Orders Process ===");
            logger.info("Retrieving all orders from the database");
            
            List<Order> orders = orderService.getAllOrders();
            
            if (orders == null) {
                logger.warning("Orders list is null - service returned null");
                return ResponseEntity.internalServerError().build();
            }
            
            logger.info("Successfully retrieved " + orders.size() + " orders");
            
            if (orders.isEmpty()) {
                logger.info("No orders found in the database");
            } else {
                logger.info("Order count breakdown:");
                long pendingCount = orders.stream().filter(o -> OrderStatus.PENDING.equals(o.getStatus())).count();
                long confirmedCount = orders.stream().filter(o -> OrderStatus.CONFIRMED.equals(o.getStatus())).count();
                long kitchenConfirmedCount = orders.stream().filter(o -> OrderStatus.KITCHEN_CONFIRMED.equals(o.getStatus())).count();
                long preparingCount = orders.stream().filter(o -> OrderStatus.PREPARING.equals(o.getStatus())).count();
                long readyCount = orders.stream().filter(o -> OrderStatus.READY.equals(o.getStatus())).count();
                long deliveredCount = orders.stream().filter(o -> OrderStatus.DELIVERED.equals(o.getStatus())).count();
                long doneCount = orders.stream().filter(o -> OrderStatus.DONE.equals(o.getStatus())).count();
                long cancelledCount = orders.stream().filter(o -> OrderStatus.CANCELLED.equals(o.getStatus())).count();
                
                logger.info("PENDING orders: " + pendingCount);
                logger.info("CONFIRMED orders: " + confirmedCount);
                logger.info("KITCHEN_CONFIRMED orders: " + kitchenConfirmedCount);
                logger.info("PREPARING orders: " + preparingCount);
                logger.info("READY orders: " + readyCount);
                logger.info("DELIVERED orders: " + deliveredCount);
                logger.info("DONE orders: " + doneCount);
                logger.info("CANCELLED orders: " + cancelledCount);
                
                logger.info("Paid orders: " + orders.stream().filter(Order::isPaid).count());
                logger.info("Unpaid orders: " + orders.stream().filter(o -> !o.isPaid()).count());
            }
            
            logger.info("=== END: Get All Orders Process ===");
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            logger.severe("Error retrieving all orders: " + e.getMessage());
            logger.severe("Stack trace: ");
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Order>> getOrdersByCustomerId(@PathVariable Long customerId) {
        try {
            List<Order> orders = orderService.getOrdersByCustomerId(customerId);
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/table/{tableNumber}")
    public ResponseEntity<List<Order>> getOrdersByTableNumber(@PathVariable int tableNumber) {
        try {
            List<Order> orders = orderService.getOrdersByTableNumber(tableNumber);
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long id) {
        try {
            return orderService.getOrderById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {
        try {
            orderService.deleteOrder(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Order> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody OrderStatusUpdateDTO statusUpdate) {
        try {
            logger.info("Attempting to update order #" + id + " status to: '" + statusUpdate.getStatus() + "'");
            
            if (statusUpdate.getStatus() == null || statusUpdate.getStatus().trim().isEmpty()) {
                logger.warning("Status update failed: status value is null or empty");
                return ResponseEntity.badRequest().build();
            }
            
            // Validate if order exists
            if (!orderService.getOrderById(id).isPresent()) {
                logger.warning("Order #" + id + " not found");
                return ResponseEntity.notFound().build();
            }
            
            Order updatedOrder = orderService.updateOrderStatus(id, statusUpdate.getStatus());
            logger.info("Successfully updated order #" + id + " status to: " + updatedOrder.getStatus());
            return ResponseEntity.ok(updatedOrder);
        } catch (IllegalArgumentException e) {
            logger.warning("Invalid status requested for order #" + id + ": '" + statusUpdate.getStatus() + "'. " + e.getMessage());
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            logger.severe("Error updating order #" + id + " status: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }

    @PutMapping("/{id}/paid")
    public ResponseEntity<Order> updateOrderPaidStatus(
            @PathVariable Long id,
            @RequestBody OrderPaidUpdateDTO paidUpdate) {
        try {
            Order updatedOrder = orderService.updateOrderPaidStatus(id, paidUpdate.isPaid());
            return ResponseEntity.ok(updatedOrder);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
} 