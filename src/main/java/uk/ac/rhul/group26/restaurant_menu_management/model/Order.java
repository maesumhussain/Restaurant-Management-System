package uk.ac.rhul.group26.restaurant_menu_management.model;

import java.time.LocalDateTime;
import java.util.List;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import com.fasterxml.jackson.annotation.JsonManagedReference;

/**
 * Represents an order in the restaurant management system.
 */
@Entity
@Table(name = "orders")
public class Order {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "customer_id", nullable = false)
  private Long customerId;

  @Column(name = "table_number", nullable = false)
  private int tableNumber;

  @Column(name = "paid", nullable = false)
  private boolean paid = false;

  @Enumerated(EnumType.STRING)
  @Column(name = "status", nullable = false, 
      columnDefinition = "TEXT CHECK(status IN ('PENDING', 'CONFIRMED', 'KITCHEN_CONFIRMED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'))")
  private OrderStatus status = OrderStatus.PENDING;

  @Column(name = "order_time", nullable = false, updatable = false)
  private LocalDateTime orderTime = LocalDateTime.now();

  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, 
      orphanRemoval = true, fetch = FetchType.LAZY)
  @JsonManagedReference
  private List<OrderItem> orderItems;

  /**
   * Default constructor.
   */
  public Order() {}

  /**
   * Constructs an Order with a customer ID and table number.
   *
   * @param customerId  the ID of the customer placing the order
   * @param tableNumber the table number associated with the order
   */
  public Order(Long customerId, int tableNumber) {
    this.customerId = customerId;
    this.tableNumber = tableNumber;
    this.status = OrderStatus.PENDING;
    this.orderTime = LocalDateTime.now();
  }

  /**
   * Gets the order ID.
   *
   * @return the order ID
   */
  public Long getId() {
    return id;
  }

  /**
   * Sets the order ID.
   *
   * @param id the order ID
   */
  public void setId(Long id) {
    this.id = id;
  }

  /**
   * Gets the customer ID.
   *
   * @return the customer ID
   */
  public Long getCustomerId() {
    return customerId;
  }

  /**
   * Sets the customer ID.
   *
   * @param customerId the customer ID
   */
  public void setCustomerId(Long customerId) {
    this.customerId = customerId;
  }

  /**
   * Gets the table number.
   *
   * @return the table number
   */
  public int getTableNumber() {
    return tableNumber;
  }

  /**
   * Sets the table number.
   *
   * @param tableNumber the table number
   */
  public void setTableNumber(int tableNumber) {
    this.tableNumber = tableNumber;
  }

  /**
   * Gets the order status.
   *
   * @return the order status
   */
  public OrderStatus getStatus() {
    return status;
  }

  /**
   * Sets the order status.
   *
   * @param status the new order status
   */
  public void setStatus(OrderStatus status) {
    this.status = status;
  }

  /**
   * Gets the order time.
   *
   * @return the order time
   */
  public LocalDateTime getOrderTime() {
    return orderTime;
  }

  /**
   * Sets the order time.
   *
   * @param orderTime the order time
   */
  public void setOrderTime(LocalDateTime orderTime) {
    this.orderTime = orderTime;
  }

  /**
   * Checks if the order has been paid.
   *
   * @return true if the order has been paid, false otherwise
   */
  public boolean isPaid() {
    return paid;
  }

  /**
   * Sets the paid status of the order.
   *
   * @param paid true if the order has been paid, false otherwise
   */
  public void setPaid(boolean paid) {
    this.paid = paid;
  }

  /**
   * Gets the list of order items.
   *
   * @return the list of order items
   */
  public List<OrderItem> getOrderItems() {
    return orderItems;
  }

  /**
   * Sets the list of order items.
   *
   * @param orderItems the list of order items
   */
  public void setOrderItems(List<OrderItem> orderItems) {
    this.orderItems = orderItems;
  }
}
