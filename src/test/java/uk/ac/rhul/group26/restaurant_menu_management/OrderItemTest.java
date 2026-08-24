package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import uk.ac.rhul.group26.restaurant_menu_management.model.Order;
import uk.ac.rhul.group26.restaurant_menu_management.model.OrderItem;

class OrderItemTest {

    private Order mockOrder;
    private OrderItem orderItem;

    @BeforeEach
    void setUp() {
        mockOrder = Mockito.mock(Order.class);
        orderItem = new OrderItem(mockOrder, 204L, 4, 30.0);
    }

    @Test
    void testConstructorAndGetters() {
        assertEquals(mockOrder, orderItem.getOrder());
        assertEquals(204L, orderItem.getMenuItemId());
        assertEquals(4, orderItem.getQuantity());
        assertEquals(30.0, orderItem.getTotalPrice());
    }

    @Test
    void testSetOrder() {
        Order newOrder = Mockito.mock(Order.class);
        orderItem.setOrder(newOrder);
        assertEquals(newOrder, orderItem.getOrder());
    }

    @Test
    void testSetMenuItemId() {
        orderItem.setMenuItemId(301L);
        assertEquals(301L, orderItem.getMenuItemId());
    }

    @Test
    void testSetQuantity() {
        orderItem.setQuantity(7);
        assertEquals(7, orderItem.getQuantity());
    }

    @Test
    void testSetTotalPrice() {
        orderItem.setTotalPrice(35.5);
        assertEquals(35.5, orderItem.getTotalPrice());
    }
}
