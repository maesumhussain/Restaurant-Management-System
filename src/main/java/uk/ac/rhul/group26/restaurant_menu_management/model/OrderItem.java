package uk.ac.rhul.group26.restaurant_menu_management.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import com.fasterxml.jackson.annotation.JsonBackReference;

/**
 * Represents an item in a customer's order.
 */
@Entity
@Table(name = "order_items")
public class OrderItem {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  
  @ManyToOne
  @JoinColumn(name = "order_id", nullable = false)
  @JsonBackReference
  private Order order;

  @Column(name = "menu_item_id", nullable = false)
  private Long menuItemId;

  @Column(name = "quantity", nullable = false)
  private int quantity;

  @Column(name = "total_price", nullable = false)
  private double totalPrice;

  /**
   * Default constructor.
   */
  public OrderItem() {}

  /**
   * Constructs an OrderItem with an order, menu item ID, quantity, and total price.
   *
   * @param order      the associated order
   * @param menuItemId the ID of the menu item
   * @param quantity   the quantity of the menu item
   * @param totalPrice the total price of the item(s)
   */
  public OrderItem(Order order, Long menuItemId, int quantity, double totalPrice) {
    this.order = order;
    this.menuItemId = menuItemId;
    this.quantity = quantity;
    this.totalPrice = totalPrice;
  }

  /**
   * Gets the order item ID.
   *
   * @return the order item ID
   */
  public Long getId() {
    return id;
  }

  /**
   * Sets the order item ID.
   *
   * @param id the order item ID
   */
  public void setId(Long id) {
    this.id = id;
  }

  /**
   * Gets the associated order.
   *
   * @return the order
   */
  public Order getOrder() {
    return order;
  }

  /**
   * Sets the associated order.
   *
   * @param order the order
   */
  public void setOrder(Order order) {
    this.order = order;
  }

  /**
   * Gets the menu item ID.
   *
   * @return the menu item ID
   */
  public Long getMenuItemId() {
    return menuItemId;
  }

  /**
   * Sets the menu item ID.
   *
   * @param menuItemId the menu item ID
   */
  public void setMenuItemId(Long menuItemId) {
    this.menuItemId = menuItemId;
  }

  /**
   * Gets the quantity of the menu item.
   *
   * @return the quantity
   */
  public int getQuantity() {
    return quantity;
  }

  /**
   * Sets the quantity of the menu item.
   *
   * @param quantity the quantity
   */
  public void setQuantity(int quantity) {
    this.quantity = quantity;
  }

  /**
   * Gets the total price of the order item.
   *
   * @return the total price
   */
  public double getTotalPrice() {
    return totalPrice;
  }

  /**
   * Sets the total price of the order item.
   *
   * @param totalPrice the total price
   */
  public void setTotalPrice(double totalPrice) {
    this.totalPrice = totalPrice;
  }
}
