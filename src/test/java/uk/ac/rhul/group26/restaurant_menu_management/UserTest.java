package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.model.User;
import uk.ac.rhul.group26.restaurant_menu_management.model.User.Role;

/**
 * Tests for the User class.
 */
public class UserTest {
  /**
   * Tests to see if the constructor initializes all fields correctly.
   */
  @Test
  public void testUserConstructor() {
    User user = new User("Maesum", "Maesum123", "Maesum@gmail.com", Role.ROLE_MANAGER);

    assertEquals("Maesum", user.getUsername());
    assertEquals("Maesum123", user.getPassword());
    assertEquals("Maesum@gmail.com", user.getEmail());
    assertEquals(Role.ROLE_MANAGER, user.getRole());
  }

  /**
   * Tests the setters and getters.
   */
  @Test
  public void testSettersAndGetters() {
    User user = new User();

    user.setId(23L);
    user.setUsername("Ilia");
    user.setPassword("Ilia456");
    user.setEmail("Ilia@outlook.com");
    user.setRole(Role.ROLE_CUSTOMER);

    assertEquals(23L, user.getId());
    assertEquals("Ilia", user.getUsername());
    assertEquals("Ilia456", user.getPassword());
    assertEquals("Ilia@outlook.com", user.getEmail());
    assertEquals(Role.ROLE_CUSTOMER, user.getRole());
  }

  /**
   * Test to check that enum roles are not null.
   */
  @Test
  public void testUserRolesNotNull() {
    for (Role role : Role.values()) {
      assertNotNull(role);
    }
  }
}
