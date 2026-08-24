package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.model.KitchenStaff;
import uk.ac.rhul.group26.restaurant_menu_management.model.User.Role;

/**
 * Test for the KitchenStaff class.
 */
public class KitchenStaffTest {
  /**
   * Test for constructor to ensure role is set to ROLE_KITCHEN_STAFF.
   */
  @Test
  public void testRoleConstructor() {
    KitchenStaff kitchenStaff = new KitchenStaff();
    assertEquals(Role.ROLE_KITCHEN_STAFF, kitchenStaff.getRole());
  }

  /**
   * Tests the constructor to verify fields are initialized correctly.
   */
  @Test
  public void testInitializeConstructor() {
    KitchenStaff kitchenStaff = new KitchenStaff("Ada", "Ada222", "ada@gmail.com");

    assertEquals("Ada", kitchenStaff.getUsername());
    assertEquals("Ada222", kitchenStaff.getPassword());
    assertEquals("ada@gmail.com", kitchenStaff.getEmail());
    assertEquals(Role.ROLE_KITCHEN_STAFF, kitchenStaff.getRole());
  }

  /**
   * Ensures a KitchenStaff object is created and not null.
   */
  @Test
  public void testKitchenStaffNotNull() {
    KitchenStaff kitchenStaff = new KitchenStaff("Risan", "Risan333", "Risan@outlook.com");
    assertNotNull(kitchenStaff);
  }

  /**
   * Tests the confirmOrder method with valid and invalid order IDs.
   */
  @Test
  public void testConfirmOrder() {
    KitchenStaff kitchenStaff = new KitchenStaff();

    assertTrue(kitchenStaff.confirmOrder(23L));
    assertFalse(kitchenStaff.confirmOrder(0L));
    assertFalse(kitchenStaff.confirmOrder(-1L));
    assertFalse(kitchenStaff.confirmOrder(null));
  }

  /**
   * Tests the notifyOrderReady method with valid and invalid order IDs.
   */
  @Test
  public void testNotifyOrderReady() {
    KitchenStaff kitchenStaff = new KitchenStaff();

    assertTrue(kitchenStaff.notifyOrderReady(7L));
    assertFalse(kitchenStaff.notifyOrderReady(0L));
    assertFalse(kitchenStaff.notifyOrderReady(-3L));
    assertFalse(kitchenStaff.notifyOrderReady(null));
  }
}
