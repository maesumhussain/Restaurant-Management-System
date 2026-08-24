package uk.ac.rhul.group26.restaurant_menu_management.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

/**
 * Represents a kitchen staff member responsible for managing and confirming orders.
 */
@Entity
@DiscriminatorValue("ROLE_KITCHEN_STAFF")
public class KitchenStaff extends User {
    
    /**
     * Default constructor
     */
    public KitchenStaff() {
        super();
        setRole(Role.ROLE_KITCHEN_STAFF);
    }

    /**
     * Constructor to create a new KitchenStaff instance
     * 
     * @param username The username for the KitchenStaff
     * @param password The password for the KitchenStaff
     * @param email The email for the KitchenStaff
     */
    public KitchenStaff(String username, String password, String email) {
        super(username, password, email, Role.ROLE_KITCHEN_STAFF);
    }

  /**
   * Confirms an order.
   *
   * @param orderId the ID of the order to confirm.
   * @return true if the order was confirmed else it is false.
   */
  public boolean confirmOrder(Long orderId) {
    if (orderId == null || orderId <= 0) {
      return false;
    }
    return true;
  }

  /**
   * Notifies when an order is ready.
   *
   * @param orderId the ID of the order.
   * @return true if the notification was sent else it is false.
   */
  public boolean notifyOrderReady(Long orderId) {
    if (orderId == null || orderId <= 0) {
      return false;
    }
    return true;
  }
}
