package uk.ac.rhul.group26.restaurant_menu_management;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * Manages database connections and queries for the restaurant menu system.
 */
public class DatabaseManager {
  private static final String URL = "jdbc:sqlite:restaurant.db";

  /**
   * Establishes a connection to the SQLite database.
   *
   * @return a Connection object or null if the connection fails.
   */
  public static Connection connect() {
    try {
      return DriverManager.getConnection(URL);
    } catch (SQLException e) {
      System.out.println("Connection failed: " + e.getMessage());
      return null;
    }
  }

  /**
   * Retrieves and prints all menu items from the database.
   */
  public static void printMenu() {
    String query = "SELECT * FROM menu";

    try (Connection conn = connect();
         Statement stmt = conn.createStatement();
         ResultSet rs = stmt.executeQuery(query)) {

      while (rs.next()) {
        System.out.println(
            "ID: " + rs.getInt("id")
            +
            ", Name: " + rs.getString("name") 
            +
            ", Price: " + rs.getDouble("price") 
            +
            ", Calories: " + rs.getInt("calories") 
            +
            ", Vegetarian: " + rs.getBoolean("is_vegetarian") 
            +
            ", Gluten-Free: " + rs.getBoolean("is_gluten_free")
        );
      }
    } catch (SQLException e) {
      System.out.println("Error retrieving menu: " + e.getMessage());
    }
  }

  /**
   * Main method to establish connection and print the menu.
   *
   * @param args Command line arguments (not used).
   */
  public static void main(String[] args) {
    System.out.println("Connecting to SQLite...");
    printMenu();
  }
}