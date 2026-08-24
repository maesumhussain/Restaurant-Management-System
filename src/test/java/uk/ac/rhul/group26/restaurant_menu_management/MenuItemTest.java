package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.exception.InvalidInputException;
import uk.ac.rhul.group26.restaurant_menu_management.model.MenuCategory;
import uk.ac.rhul.group26.restaurant_menu_management.model.MenuItem;

/**
 * Tests for the MenuItem class.
 */
public class MenuItemTest {

  /**
   * Tests to see if constructor initializes values correctly and computes profit margin.
   */
  @Test
  public void testMenuItemConstructorValid() throws InvalidInputException {
    MenuItem item =
        new MenuItem("Guacamole", 6.5, 2.5, "Fresh avocado mashed with lime, onion, and cilantro.",
            true, 200, true, true, MenuCategory.starter);

    assertEquals("Guacamole", item.getName());
    assertEquals(6.5, item.getPrice());
    assertEquals(2.5, item.getproduction_cost());
    assertTrue(item.isAvailable());
    assertEquals(200, item.getCalories());
    assertTrue(item.isVegetarian());
    assertTrue(item.isGlutenFree());
    assertEquals(MenuCategory.starter, item.getCategory());
    assertTrue(item.getProfitMargin() >= 0.6);
  }

  /**
   * Test to see if constructor throws exception if profit margin is less than 60%.
   */
  @Test
  public void testConstructorInvalidProfitMargin() {
    assertThrows(InvalidInputException.class, () -> {
      new MenuItem("Guacamole", 6.5, 5, "Fresh avocado mashed with lime, onion, and cilantro.",
          true, 200, true, true, MenuCategory.starter);
    });
  }

  /**
   * Testing the setters and getters.
   */
  @Test
  public void testSettersAndGetters() throws InvalidInputException {
    MenuItem item =
        new MenuItem("Guacamole", 6.5, 2.5, "Fresh avocado mashed with lime, onion, and cilantro.",
            true, 200, true, true, MenuCategory.starter);

    item.setName("Nachos");
    item.setPrice(7.5);
    item.setDescription("Crispy tortilla chips topped with cheese, jalapeños, and beans.");
    item.setIsAvailable(false);
    item.setCalories(300);
    item.setIsVegetarian(false);
    item.setIsGlutenFree(false);
    item.setMenuCategory(MenuCategory.side);
    item.setImagePath("/images/nacho.jpg");

    assertEquals("Nachos", item.getName());
    assertEquals(7.5, item.getPrice());
    assertEquals("Crispy tortilla chips topped with cheese, jalapeños, and beans.",
        item.getDescription());
    assertFalse(item.isAvailable());
    assertEquals(300, item.getCalories());
    assertFalse(item.isVegetarian());
    assertFalse(item.isGlutenFree());
    assertEquals(MenuCategory.side, item.getCategory());
    assertEquals("/images/nacho.jpg", item.getImagePath());
  }

  /**
   * Test for setting profit margin directly with valid and invalid values.
   */
  @Test
  public void testSetProfitMargin() throws InvalidInputException {
    MenuItem item = new MenuItem("Burritos", 10.5, 4.0,
        "Flour tortilla filled with beans, rice, cheese, and meat.", true, 600, false, false,
        MenuCategory.main);

    item.setProfitMargin(0.7);
    assertEquals(0.7, item.getProfitMargin());

    assertThrows(InvalidInputException.class, () -> {
      item.setProfitMargin(0.5);
    });
  }

  /**
   * Test updating production cost and re-validating profit margin.
   */
  @Test
  public void testSetProductionCostValidAndInvalid() throws InvalidInputException {
    MenuItem item = new MenuItem("Chocolate Fudge Cake", 4.99, 1.8,
        "Rich chocolate sponge layered with chocolate fudge icing.", true, 400, true, false,
        MenuCategory.dessert);

    item.setproduction_cost(1.9);
    assertEquals(1.9, item.getproduction_cost());

    assertThrows(InvalidInputException.class, () -> {
      item.setproduction_cost(3.5);
    });
  }
}
