package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.model.Customer;
import uk.ac.rhul.group26.restaurant_menu_management.model.User.Role;

/**
 * Tests for the Customer class.
 */
public class CustomerTest {
  /**
   * Tests the default constructor sets role to ROLE_CUSTOMER.
   */
  @Test
  public void testDefaultConstructor() {
    Customer customer = new Customer();
    assertEquals(Role.ROLE_CUSTOMER, customer.getRole());
  }

  /**
   * Tests to make sure that the constructor sets fields correctly.
   */
  @Test
  public void testParameterizedConstructor() {
    Customer customer = new Customer("Jasmine", "Jasmine789", "Jasmine@yahoo.com");

    assertEquals("Jasmine", customer.getUsername());
    assertEquals("Jasmine789", customer.getPassword());
    assertEquals("Jasmine@yahoo.com", customer.getEmail());
    assertEquals(Role.ROLE_CUSTOMER, customer.getRole());
  }

  /**
   * Ensures that the Customer object is not null.
   */
  @Test
  public void testCustomerObjectNotNull() {
    Customer customer = new Customer("Marios", "Marios111", "Marios@hotmail.com");
    assertNotNull(customer);
  }
}
