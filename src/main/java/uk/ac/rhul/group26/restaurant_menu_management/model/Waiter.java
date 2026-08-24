package uk.ac.rhul.group26.restaurant_menu_management.model;

import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import uk.ac.rhul.group26.restaurant_menu_management.exception.InvalidOrderStatusException;
import uk.ac.rhul.group26.restaurant_menu_management.exception.KitchenStaffNotNotifiedException;

/**
 * Represents a waiter in the restaurant management system.
 */
@Entity
@DiscriminatorValue("ROLE_WAITER")
public class Waiter extends User {

  /**
   * Default constructor
   */
  public Waiter() {
    super();
    setRole(Role.ROLE_WAITER);
  }

  /**
   * Constructor to create a new Waiter instance
   * 
   * @param username The username for the Waiter
   * @param password The password for the Waiter
   * @param email The email for the Waiter
   */
  public Waiter(String username, String password, String email) {
    super(username, password, email, Role.ROLE_WAITER);
  }

  /**
   * Confirms an order. Throws an exception if the order is null.
   * 
   * @param o The order to be confirmed.
   * @return true if the order is successfully confirmed.
   * @throws InvalidOrderStatusException if the order is null.
   */
  public boolean confirmOrder(Order o) throws InvalidOrderStatusException {
    if (o == null) {
      throw new InvalidOrderStatusException("Order is null and cannot be confirmed.");
    }
    return true;
  }

  /**
   * Updates the status of an order. Gives a suggestion to the customer and updates the order with
   * the new item. Throws an exception if the order or status is invalid.
   * 
   * @param o The order to be updated.
   * @param status The new status to update the order with.
   * @return true if the order status is successfully updated.
   * @throws InvalidOrderStatusException if the order or status is invalid.
   */
  public boolean updateOrder(Order o, String status) throws InvalidOrderStatusException {
    if (o == null || status == null || status.isEmpty()) {
      throw new InvalidOrderStatusException("Order or status is invalid.");
    }
    // Suggest an item to the customer
    String suggestedItem = "ice cream";
    System.out.println("Would you like to add " + suggestedItem + " to your order?");

    // Retrieve current order items and add the suggested item
    List<OrderItem> updatedItems = new ArrayList<OrderItem>(o.getOrderItems());
    // updatedItems.add(new OrderItem(suggestedItem));

    // Update the order with new items
    o.setOrderItems(updatedItems);
    o.setStatus(OrderStatus.valueOf(status));
    return true;
  }

  /**
   * Notifies the kitchen about an order. Throws an exception if the order is null.
   * 
   * @param o The order to notify the kitchen about.
   * @return true if the kitchen is successfully notified.
   * @throws KitchenStaffNotNotifiedException if the order is null.
   */
  public boolean notifyKitchen(Order o) throws KitchenStaffNotNotifiedException {
    if (o == null) {
      throw new KitchenStaffNotNotifiedException("Order is null, cannot notify kitchen.");
    }
    return true;
  }
}
