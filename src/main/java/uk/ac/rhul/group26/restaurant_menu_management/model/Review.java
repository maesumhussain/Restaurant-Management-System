package uk.ac.rhul.group26.restaurant_menu_management.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Entity
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String firstName;
    private String lastName;
    private int rating;
    private String text;
    private String date;

    public Review() {}

    public Review(String firstName, String lastName, int rating, String text) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.rating = rating;
        this.text = text;
        this.date = LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM d, yyyy"));
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
}