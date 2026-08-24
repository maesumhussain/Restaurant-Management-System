package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.model.Order;
import uk.ac.rhul.group26.restaurant_menu_management.model.OrderItem;
import uk.ac.rhul.group26.restaurant_menu_management.model.OrderStatus;

/**
 * Test class for the Order.java. Ensures that the Order class functions correctly, including its
 * properties and relationships.
 */
class OrderTest {

  private Order order;


  @BeforeEach
  void setUp() {
    order = new Order(1L, 10);

  }


  @Test
  void testConstructor() {
    assertEquals(1L, order.getCustomerId());
    assertEquals(10, order.getTableNumber());
    assertEquals(OrderStatus.PENDING, order.getStatus());
    assertNotNull(order.getOrderTime());

  }

  @Test
  void setterAndGetterTest() {
    order.setId(120L);
    assertEquals(120L, order.getId());
    order.setCustomerId(10L);
    assertEquals(10L, order.getCustomerId());
    order.setTableNumber(12);
    assertEquals(12, order.getTableNumber());
    order.setStatus(OrderStatus.CONFIRMED);
    assertEquals(OrderStatus.CONFIRMED, order.getStatus());
    order.setPaid(true);
    assertTrue(order.isPaid());

  }

  @Test
  void testOrderItems() {
    OrderItem item = new OrderItem();
    List<OrderItem> itemList = new ArrayList<>();
    itemList.add(item);

    order.setOrderItems(itemList);
    assertEquals(1, order.getOrderItems().size());
    assertEquals(item, order.getOrderItems().get(0));
  }
}
