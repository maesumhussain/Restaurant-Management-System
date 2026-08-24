package uk.ac.rhul.group26.restaurant_menu_management.service;

import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import uk.ac.rhul.group26.restaurant_menu_management.model.Order;
import uk.ac.rhul.group26.restaurant_menu_management.model.OrderItem;
import uk.ac.rhul.group26.restaurant_menu_management.model.OrderStatus;
import uk.ac.rhul.group26.restaurant_menu_management.repository.OrderRepository;
import uk.ac.rhul.group26.restaurant_menu_management.exception.KitchenStaffNotNotifiedException;

@Service
public class OrderService {

  private final OrderRepository orderRepository;

 
  @Autowired
  public OrderService(OrderRepository orderRepository) {
    this.orderRepository = orderRepository;
  }


  @Transactional
  public Order createOrder(Order order) {
    try {
      System.out.println("OrderService.createOrder - Start");
      System.out.println("Order details: customerId=" + order.getCustomerId() 
          + ", tableNumber=" + order.getTableNumber()
          + ", status=" + order.getStatus());
      
      if (order.getOrderItems() != null && !order.getOrderItems().isEmpty()) {
        System.out.println("Processing " + order.getOrderItems().size() + " order items");
        for (OrderItem item : order.getOrderItems()) {
          System.out.println("Setting order reference on item: menuItemId=" + item.getMenuItemId());
          item.setOrder(order);
        }
      } else {
        System.out.println("No order items to process");
      }
      
      System.out.println("Saving order with items");
      Order savedOrder = orderRepository.save(order);
      System.out.println("OrderService.createOrder - Complete. Order ID: " + savedOrder.getId());
      
      return savedOrder;
    } catch (Exception e) {
      System.err.println("OrderService.createOrder - Error: " + e.getMessage());
      e.printStackTrace();
      throw e; 
    }
  }

 
  public List<Order> getAllOrders() {
    System.out.println("OrderService.getAllOrders - Fetching all orders");
    List<Order> orders = orderRepository.findAll();

    orders.forEach(order -> {
      if (order.getOrderItems() != null) {
        order.getOrderItems().size();
      }
    });
    System.out.println("OrderService.getAllOrders - Found " + orders.size() + " orders");
    return orders;
  }

  
  public List<Order> getOrdersByCustomerId(Long customerId) {
    System.out.println("OrderService.getOrdersByCustomerId - Fetching orders for customer: " + customerId);
    List<Order> orders = orderRepository.findByCustomerId(customerId);
    System.out.println("OrderService.getOrdersByCustomerId - Found " + orders.size() + " orders");
    return orders;
  }


  public List<Order> getOrdersByTableNumber(int tableNumber) {
    System.out.println("OrderService.getOrdersByTableNumber - Fetching orders for table: " + tableNumber);
    List<Order> orders = orderRepository.findByTableNumber(tableNumber);
    System.out.println("OrderService.getOrdersByTableNumber - Found " + orders.size() + " orders");
    return orders;
  }


  public Optional<Order> getOrderById(Long id) {
    System.out.println("OrderService.getOrderById - Fetching order: " + id);
    Optional<Order> order = orderRepository.findById(id);
    System.out.println("OrderService.getOrderById - Order found: " + order.isPresent());
    return order;
  }

  public Order updateOrderStatus(Long id, String statusStr) {
    System.out.println("OrderService.updateOrderStatus - Updating order " + id + " to status: " + statusStr);
    try {
      // Convert string to enum, trim and uppercase to handle case insensitivity
      OrderStatus status = OrderStatus.valueOf(statusStr.trim().toUpperCase());
      
      return orderRepository.findById(id).map(order -> {
        order.setStatus(status);
        Order updatedOrder = orderRepository.save(order);
        System.out.println("OrderService.updateOrderStatus - Order updated successfully to " + status);
        return updatedOrder;
      }).orElseThrow(() -> {
        System.err.println("OrderService.updateOrderStatus - Order not found with id: " + id);
        return new RuntimeException("Order not found with id: " + id);
      });
    } catch (IllegalArgumentException e) {
      System.err.println("OrderService.updateOrderStatus - Invalid status value: '" + statusStr + "'. Valid values are: " + 
                       java.util.Arrays.toString(OrderStatus.values()));
      throw new RuntimeException("Invalid order status: " + statusStr, e);
    } catch (Exception e) {
      System.err.println("OrderService.updateOrderStatus - Unexpected error: " + e.getMessage());
      e.printStackTrace();
      throw new RuntimeException("Failed to update order status", e);
    }
  }

  public Order updateOrderPaidStatus(Long id, boolean paid) {
    System.out.println("OrderService.updateOrderPaidStatus - Updating order " + id + " paid status to: " + paid);
    return orderRepository.findById(id).map(order -> {
      order.setPaid(paid);
      Order updatedOrder = orderRepository.save(order);
      System.out.println("OrderService.updateOrderPaidStatus - Order paid status updated successfully");
      return updatedOrder;
    }).orElseThrow(() -> {
      System.err.println("OrderService.updateOrderPaidStatus - Order not found with id: " + id);
      return new RuntimeException("Order not found with id: " + id);
    });
  }

 
  public void deleteOrder(Long id) {
    System.out.println("OrderService.deleteOrder - Deleting order: " + id);
    orderRepository.deleteById(id);
    System.out.println("OrderService.deleteOrder - Order deleted successfully");
  }

  public Order save(Order order) {
    System.out.println("OrderService.save - Saving order: " + order.getId());
    return orderRepository.save(order);
  }

  public void notifyKitchen(Order order) throws KitchenStaffNotNotifiedException {
    System.out.println("OrderService.notifyKitchen - Notifying kitchen about order: " + order.getId());
    try {
      order.setStatus(OrderStatus.READY);
      orderRepository.save(order);
    } catch (Exception e) {
      throw new KitchenStaffNotNotifiedException("Failed to notify kitchen about order: " + order.getId());
    }
  }
}
