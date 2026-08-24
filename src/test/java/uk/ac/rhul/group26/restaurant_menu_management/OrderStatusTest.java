package uk.ac.rhul.group26.restaurant_menu_management;

import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.model.OrderStatus;
import static org.junit.jupiter.api.Assertions.*;

class orderStatusTest {
  
  @Test
  void testOrderStatus() {
    OrderStatus[] statuses = OrderStatus.values();
    assertEquals(8, statuses.length, "Number of OrderStatus values not valid");

    assertEquals(OrderStatus.PENDING, OrderStatus.valueOf("PENDING"));
    assertEquals(OrderStatus.CONFIRMED, OrderStatus.valueOf("CONFIRMED"));
    assertEquals(OrderStatus.KITCHEN_CONFIRMED, OrderStatus.valueOf("KITCHEN_CONFIRMED"));
    assertEquals(OrderStatus.PREPARING, OrderStatus.valueOf("PREPARING"));
    assertEquals(OrderStatus.READY, OrderStatus.valueOf("READY"));
    assertEquals(OrderStatus.DELIVERED, OrderStatus.valueOf("DELIVERED"));
    assertEquals(OrderStatus.DONE, OrderStatus.valueOf("DONE"));
    assertEquals(OrderStatus.CANCELLED, OrderStatus.valueOf("CANCELLED"));
  }
  
}