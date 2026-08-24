package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.model.MenuCategory;

/**
 * Tests for the MenuCategory enum.
 */
public class MenuCategoryTest {

  /**
   * Test to verify that all defined enum values exist and are in correct order.
   */
  @Test
  public void testEnumValues() {
    MenuCategory[] categories = MenuCategory.values();

    assertEquals(5, categories.length);
    assertEquals(MenuCategory.starter, categories[0]);
    assertEquals(MenuCategory.main, categories[1]);
    assertEquals(MenuCategory.side, categories[2]);
    assertEquals(MenuCategory.dessert, categories[3]);
    assertEquals(MenuCategory.beverage, categories[4]);
  }
}
