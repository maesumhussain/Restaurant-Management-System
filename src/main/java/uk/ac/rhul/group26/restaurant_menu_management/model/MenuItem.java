package uk.ac.rhul.group26.restaurant_menu_management.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import uk.ac.rhul.group26.restaurant_menu_management.exception.InvalidInputException;

/**
 * Represents a single menu item in the restaurant.
 */
@Entity
@Table(name = "menu")
public class MenuItem {

  @Id
  @GeneratedValue
  private Long id;

  @Column(nullable = false)
  private String name;
  @Column(nullable = false)
  private double price;
  @Column(nullable = false)
  private double production_cost;
  @Column(nullable = false)
  private double profitMargin;
  @Column(nullable = true)
  private String description;
  @Column(name = "is_available", nullable = false)
  @JsonProperty("isAvailable")
  private boolean isAvailable;
  @Column(nullable = false)
  private int calories;
  @Column(nullable = false)
  @JsonProperty("isVegetarian")
  private boolean isVegetarian;
  @Column(nullable = false)
  @JsonProperty("isGlutenFree")
  private boolean isGlutenFree;
  @Column(nullable = false)
  private String imagePath;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private MenuCategory category;


  /**
   * Constructs an empty menu.
   */
  public MenuItem() {}

  /**
   * Constructs a MenuItem with specified attributes.
   *
   * @param id the unique id given to each item.
   * @param name the name of the menu item.
   * @param price the price of the item.
   * @param production_cost the cost to produce the menu item
   * @param description the description of the item.
   * @param is_available whether the item is available.
   * @param calories the calorie count.
   * @param is_vegetarian whether the item is vegetarian.
   * @param is_gluten_free whether the item is gluten-free.
   * @param category the category the item belongs to
   * @throws InvalidInputException
   */

  public MenuItem(String name, double price, double production_cost, String description,
      boolean is_available, int calories, boolean is_vegetarian, boolean is_gluten_free,
      MenuCategory category) throws InvalidInputException {
    this.name = name;
    this.price = price;
    this.production_cost = production_cost;
    this.description = description;
    this.isAvailable = is_available;
    this.calories = calories;
    this.isVegetarian = is_vegetarian;
    this.isGlutenFree = is_gluten_free;
    this.category = category;
    updateProfitMargin();
  }

  public String getImagePath() {
    return imagePath;
  }

  public void setImagePath(String imagePath) {
    this.imagePath = imagePath;
  }

  public void setId(Long id) {
    this.id = id;
  }

  public String getName() {
    return name;
  }

  public Long getId() {
    return id;
  }

  public void setName(String name) {
    this.name = name;
  }

  public double getPrice() {
    return price;
  }

  public void setPrice(double price) {
    this.price = price;
  }

  public double getproduction_cost() {
    return production_cost;
  }

  public void setproduction_cost(double production_cost) throws InvalidInputException {
    this.production_cost = production_cost;
    updateProfitMargin();
  }

  public double getProfitMargin() {
    return profitMargin;
  }

  public void setProfitMargin(double profitMargin) throws InvalidInputException {
    if (profitMargin < 0.6) {
      throw new InvalidInputException("Profit margin must be at least 60%.");
    }
    this.profitMargin = profitMargin;
  }

  private void updateProfitMargin() throws InvalidInputException {
    if (price > 0) {
      double margin = (price - production_cost) / price;
      if (margin < 0.6) {
        throw new InvalidInputException("Calculated profit margin must be at least 60%.");
      }
      this.profitMargin = margin;
    }
  }

  public MenuCategory getMenuCategory() {
    return this.category;
  }

  public void setMenuCategory(MenuCategory category) {
    this.category = category;
  }

  public String getDescription() {
    return description;
  }

  public void setDescription(String description) {
    this.description = description;
  }

  public boolean isAvailable() {
    return isAvailable;
  }

  public void setIsAvailable(boolean isAvailable) {
    this.isAvailable = isAvailable;
  }

  public int getCalories() {
    return calories;
  }

  public void setCalories(int calories) {
    this.calories = calories;
  }

  public boolean isVegetarian() {
    return isVegetarian;
  }

  public void setIsVegetarian(boolean isVegetarian) {
    this.isVegetarian = isVegetarian;
  }

  public boolean isGlutenFree() {
    return isGlutenFree;
  }

  public void setIsGlutenFree(boolean isGlutenFree) {
    this.isGlutenFree = isGlutenFree;
  }

  public MenuCategory getCategory() {
    return category;
  }

  public void setCategory(MenuCategory category) {
    this.category = category;
  }
}
