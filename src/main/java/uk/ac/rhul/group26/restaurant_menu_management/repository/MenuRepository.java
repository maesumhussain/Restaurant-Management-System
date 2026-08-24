package uk.ac.rhul.group26.restaurant_menu_management.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.group26.restaurant_menu_management.model.MenuCategory;
import uk.ac.rhul.group26.restaurant_menu_management.model.MenuItem;

@Repository
public interface MenuRepository extends JpaRepository<MenuItem, Long> {

  // Find all items in a specific category (e.g., starter,main, sides etc)
  List<MenuItem> findByCategory(MenuCategory category);

  // Find all available items
  List<MenuItem> findByIsAvailableTrue();

  // Find vegetarian items
  List<MenuItem> findByIsVegetarianTrue();

  // Find gluten-free items
  List<MenuItem> findByIsGlutenFreeTrue();

  // Find items below a certain price
  List<MenuItem> findByPriceLessThan(double price);
}

