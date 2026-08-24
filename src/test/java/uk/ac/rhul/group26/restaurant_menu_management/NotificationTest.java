package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import java.util.Date;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.model.Notification;

/**
 * Tests for the {@link Notification} class.
 */
public class NotificationTest {

  /**
   * Tests the constructor and verifies that all fields are initially null or false.
   */
  @Test
  public void testConstructor() {
    Notification notification = new Notification();

    assertNull(notification.getTitle(), "Title should be null");
    assertNull(notification.getMessage(), "Message should be null");
    assertNull(notification.getType(), "Type should be null");
    assertNull(notification.getTimestamp(), "Timestamp should be null");
    assertNull(notification.getOrderId(), "Order ID should be null");
    assertFalse(notification.isRead(), "Read should be false");
  }

  /**
   * Tests the parameterized constructor and verifies that all fields are correctly assigned.
   */
  @Test
  public void testParameterizedConstructor() {
    String title = "Order Update";
    String message = "Your order has been dispatched.";
    String type = "INFO";
    Date timestamp = new Date();
    Long orderId = 12345L;
    boolean read = true;

    Notification notification = new Notification(title, message, type, timestamp, orderId, read);

    assertEquals(title, notification.getTitle(), "Title should match");
    assertEquals(message, notification.getMessage(), "Message should match");
    assertEquals(type, notification.getType(), "Type should match");
    assertEquals(timestamp, notification.getTimestamp(), "Timestamp should match");
    assertEquals(orderId, notification.getOrderId(), "Order ID should match");
    assertTrue(notification.isRead(), "Read should be true");
  }

  /**
   * Tests the setter and getter methods.
   */
  @Test
  public void testSettersAndGetters() {
    Notification notification = new Notification();

    String title = "New Notification";
    String message = "This is a new message";
    String type = "ALERT";
    Date timestamp = new Date();
    Long orderId = 67890L;
    boolean read = true;

    notification.setTitle(title);
    notification.setMessage(message);
    notification.setType(type);
    notification.setTimestamp(timestamp);
    notification.setOrderId(orderId);
    notification.setRead(read);

    assertEquals(title, notification.getTitle());
    assertEquals(message, notification.getMessage());
    assertEquals(type, notification.getType());
    assertEquals(timestamp, notification.getTimestamp());
    assertEquals(orderId, notification.getOrderId());
    assertTrue(notification.isRead());
  }
}
