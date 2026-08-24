package uk.ac.rhul.group26.restaurant_menu_management.repository;
import uk.ac.rhul.group26.restaurant_menu_management.model.User;
import uk.ac.rhul.group26.restaurant_menu_management.model.User.Role;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long>{
  User findByUsername(String username);
  Boolean existsByUsername(String username);
  List<User> findByRole(Role role);
  Optional<User> findByUsernameAndRole(String username, Role role);
}