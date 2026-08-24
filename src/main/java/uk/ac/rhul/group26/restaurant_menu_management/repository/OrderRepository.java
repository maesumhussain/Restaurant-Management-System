package uk.ac.rhul.group26.restaurant_menu_management.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.group26.restaurant_menu_management.model.Order;

/**
 * Interface of Repository for managing Order entities. Extends JpaRepository to provide built-in
 * CRUD operations.
 */
@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

  /**
   * Retrieves all orders for a customer.
   * 
   * @param customerId the ID of the customer
   * @return a list of orders belonging to the given customer
   */
  List<Order> findByCustomerId(Long customerId);

  /**
   * Retrieves all orders for a table.
   * 
   * @param tableNumber the table number
   * @return a list of orders associated with the given table
   */
  List<Order> findByTableNumber(int tableNumber);
}
