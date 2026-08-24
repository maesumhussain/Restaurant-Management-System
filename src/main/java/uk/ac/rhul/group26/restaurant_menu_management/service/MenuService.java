package uk.ac.rhul.group26.restaurant_menu_management.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import uk.ac.rhul.group26.restaurant_menu_management.model.MenuCategory;
import uk.ac.rhul.group26.restaurant_menu_management.model.MenuItem;
import uk.ac.rhul.group26.restaurant_menu_management.repository.MenuRepository;
import java.util.List;
import java.util.Optional;

@Service
public class MenuService {

    @Autowired
    private MenuRepository menuRepository;

    public List<MenuItem> getAllMenuItems() {
        return menuRepository.findAll();
    }

    public Optional<MenuItem> getMenuItemById(Long id) {
        return menuRepository.findById(id);
    }

    public MenuItem addMenuItem(MenuItem MenuItems) {
        return menuRepository.save(MenuItems);
    }

    public Optional<MenuItem> updateMenuItem(Long id, MenuItem MenuItems) {
        if (!menuRepository.existsById(id)) {
            return Optional.empty();
        }
        MenuItems.setId(id);
        return Optional.of(menuRepository.save(MenuItems));
    }

    public boolean deleteMenuItem(Long id) {
        if (!menuRepository.existsById(id)) {
            return false;
        }
        menuRepository.deleteById(id);
        return true;
    }

    public List<MenuItem> getMenuItemsByCategory(String category) {
        return menuRepository.findByCategory(MenuCategory.valueOf(category));
    }

    public List<MenuItem> getAvailableMenuItems() {
        return menuRepository.findByIsAvailableTrue();
    }

    
    public List<MenuItem> getVegetarianMenuItems() {
        return menuRepository.findByIsVegetarianTrue();
    }

    public List<MenuItem> getGlutenFreeMenuItems() {
        return menuRepository.findByIsGlutenFreeTrue();
    }
}