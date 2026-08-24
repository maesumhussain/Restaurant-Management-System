package uk.ac.rhul.group26.restaurant_menu_management.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import jakarta.persistence.Transient;
import uk.ac.rhul.group26.restaurant_menu_management.service.MenuService;

@Entity
@DiscriminatorValue("ROLE_MANAGER")
public class Manager extends User {

  @Transient
  private MenuService menuService;

  /**
   * Default constructor.
   */
  public Manager() {
    super();
  }

  /**
   * Constructs.
   *
   * @param username The username for the Manager.
   * @param password The password for the Manager.
   * @param email The email for the Manager.
   * @param menuService The service used for handling menu operations.
   */
  public Manager(String username, String password, String email, MenuService menuService) {
    super(username, password, email, Role.ROLE_MANAGER);
    this.menuService = menuService;
  }
}
