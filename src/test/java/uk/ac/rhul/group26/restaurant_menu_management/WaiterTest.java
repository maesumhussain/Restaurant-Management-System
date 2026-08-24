package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import java.util.Collections;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.exception.InvalidOrderStatusException;
import uk.ac.rhul.group26.restaurant_menu_management.exception.KitchenStaffNotNotifiedException;
import uk.ac.rhul.group26.restaurant_menu_management.model.Order;
import uk.ac.rhul.group26.restaurant_menu_management.model.OrderStatus;
import uk.ac.rhul.group26.restaurant_menu_management.model.User.Role;
import uk.ac.rhul.group26.restaurant_menu_management.model.Waiter;

/**
 * Tests for the {@link Waiter} class.
 */
public class WaiterTest {

  private Waiter waiter;
  private Order order;

  /**
   * Initializes test instances before each test method.
   */
  @BeforeEach
  public void setUp() {
    waiter = new Waiter("Marios", "Marios123", "Marios@outlook.com");
    order = new Order();
    order.setOrderItems(Collections.emptyList());
    order.setStatus(OrderStatus.PENDING);
  }

  /**
   * Tests the constructor of Waiter.
   */
  @Test
  public void testConstructorNull() {
    Waiter w = new Waiter();
    assertNotNull(w, "Waiter instance should not be null");
    assertEquals(Role.ROLE_WAITER, w.getRole(), "Role should be ROLE_WAITER");
  }

  /**
   * Tests the constructor of Waiter.
   */
  @Test
  public void testConstructorFields() {
    assertEquals("Marios", waiter.getUsername(), "Username should match");
    assertEquals("Marios123", waiter.getPassword(), "Password should match");
    assertEquals("Marios@outlook.com", waiter.getEmail(), "Email should match");
    assertEquals(Role.ROLE_WAITER, waiter.getRole(), "Role should be ROLE_WAITER");
  }

  /**
   * Tests confirmOrder method with a valid order.
   */
  @Test
  public void testConfirmOrderSuccess() throws InvalidOrderStatusException {
    assertTrue(waiter.confirmOrder(order), "Should return true when order is valid");
  }

  /**
   * Tests confirmOrder method with a null order.
   */
  @Test
  public void testConfirmOrderNullThrowsException() {
    assertThrows(InvalidOrderStatusException.class, () -> waiter.confirmOrder(null),
        "Should throw InvalidOrderStatusException when order is null");
  }

  /**
   * Tests updateOrder with valid order and status.
   */
  @Test
  public void testUpdateOrderSuccess() throws InvalidOrderStatusException {
    assertTrue(waiter.updateOrder(order, "DONE"), "Should update order and return true");
    assertEquals(OrderStatus.DONE, order.getStatus(), "Order status should be updated to DONE");
  }

  /**
   * Tests updateOrder with invalid input.
   */
  @Test
  public void testUpdateOrderInvalidThrowsException() {
    assertThrows(InvalidOrderStatusException.class, () -> waiter.updateOrder(null, "PENDING"),
        "Should throw when order is null");
    assertThrows(InvalidOrderStatusException.class, () -> waiter.updateOrder(order, ""),
        "Should throw when status is empty");
  }

  /**
   * Tests notifyKitchen with valid order.
   */
  @Test
  public void testNotifyKitchenSuccess() throws KitchenStaffNotNotifiedException {
    assertTrue(waiter.notifyKitchen(order), "Should notify kitchen successfully");
  }

  /**
   * Tests notifyKitchen with null order.
   */
  @Test
  public void testNotifyKitchenNullThrowsException() {
    assertThrows(KitchenStaffNotNotifiedException.class, () -> waiter.notifyKitchen(null),
        "Should throw KitchenStaffNotNotifiedException when order is null");
  }
}
