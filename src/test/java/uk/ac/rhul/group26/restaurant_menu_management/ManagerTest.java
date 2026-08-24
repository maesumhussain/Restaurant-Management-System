package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.model.Manager;
import uk.ac.rhul.group26.restaurant_menu_management.model.User.Role;
import uk.ac.rhul.group26.restaurant_menu_management.service.MenuService;

/**
 * Unit tests for the {@link Manager} class. Verifies that Manager instances are created correctly
 * with the expected attributes.
 */
public class ManagerTest {

  private MenuService mockMenuService;

  /**
   * Sets up the test environment by initializing the mocked MenuService.
   */
  @BeforeEach
  public void setUp() {
    mockMenuService = mock(MenuService.class);
  }

  /**
   * Tests the constructor of Manager. Verifies that the constructor initializes the object without
   * throwing exceptions.
   */
  @Test
  public void testDefaultConstructor() {
    Manager manager = new Manager();
    assertNotNull(manager, "Manager instance should not be null");
  }

  /**
   * Tests the constructor of Manager. Verifies that the username, password, email, and role are
   * correctly set.
   */
  @Test
  public void testConstructor() {
    String username = "Maesum";
    String password = "Maesum.07";
    String email = "Maesum@gmail.com";

    Manager manager = new Manager(username, password, email, mockMenuService);

    assertEquals(username, manager.getUsername(),
        "Username should match the one passed to constructor");
    assertEquals(password, manager.getPassword(),
        "Password should match the one passed to constructor");
    assertEquals(email, manager.getEmail(), "Email should match the one passed to constructor");
    assertEquals(Role.ROLE_MANAGER, manager.getRole(), "Role should be set to ROLE_MANAGER");
  }
}
