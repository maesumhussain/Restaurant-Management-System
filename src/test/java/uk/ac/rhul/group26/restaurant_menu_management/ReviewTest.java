package uk.ac.rhul.group26.restaurant_menu_management;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.group26.restaurant_menu_management.model.Review;

/**
 * Tests for the {@link Review} class.
 */
public class ReviewTest {

  /**
   * Tests the constructor of the Review class. Verifies that an instance is created and fields are
   * initially null or default.
   */
  @Test
  public void testDefaultConstructor() {
    Review review = new Review();

    assertNotNull(review, "Review instance should not be null");
    assertNull(review.getId(), "ID should be null");
    assertNull(review.getFirstName(), "First name should be null");
    assertNull(review.getLastName(), "Last name should be null");
    assertEquals(0, review.getRating(), "Default rating should be 0");
    assertNull(review.getText(), "Text should be null");
    assertNull(review.getDate(), "Date should be null");
  }

  /**
   * Tests the constructor of the Review class.
   */
  @Test
  public void testParameterizedConstructor() {
    String firstName = "Ilia";
    String lastName = "Zarei";
    int rating = 5;
    String text = "The food was delicious and the service was great!";
    String expectedDate = LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM d, yyyy"));

    Review review = new Review(firstName, lastName, rating, text);

    assertEquals(firstName, review.getFirstName(), "First name should match");
    assertEquals(lastName, review.getLastName(), "Last name should match");
    assertEquals(rating, review.getRating(), "Rating should match");
    assertEquals(text, review.getText(), "Text should match");
    assertEquals(expectedDate, review.getDate(), "Date should be today's formatted date");
  }

  /**
   * Tests the getter and setter methods of the Review class.
   */
  @Test
  public void testSettersAndGetters() {
    Review review = new Review();

    Long id = 101L;
    String firstName = "John";
    String lastName = "Doe";
    int rating = 4;
    String text = "Nice atmosphere";
    String date = "April 4, 2025";

    review.setId(id);
    review.setFirstName(firstName);
    review.setLastName(lastName);
    review.setRating(rating);
    review.setText(text);
    review.setDate(date);

    assertEquals(id, review.getId());
    assertEquals(firstName, review.getFirstName());
    assertEquals(lastName, review.getLastName());
    assertEquals(rating, review.getRating());
    assertEquals(text, review.getText());
    assertEquals(date, review.getDate());
  }
}

