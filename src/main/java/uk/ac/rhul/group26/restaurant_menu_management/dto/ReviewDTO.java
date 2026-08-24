package uk.ac.rhul.group26.restaurant_menu_management.dto;

public class ReviewDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private int rating;
    private String text;
    private String date;

    public ReviewDTO() {}

    public ReviewDTO(String firstName, String lastName, int rating, String text, String date) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.rating = rating;
        this.text = text;
        this.date = date;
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