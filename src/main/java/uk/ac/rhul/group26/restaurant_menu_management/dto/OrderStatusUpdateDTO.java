package uk.ac.rhul.group26.restaurant_menu_management.dto;

/**
 * DTO for updating order status
 */
public class OrderStatusUpdateDTO {
    private String status;

    // Default constructor.
    public OrderStatusUpdateDTO() {
    }

    public OrderStatusUpdateDTO(String status) {
        this.status = status;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    @Override
    public String toString() {
        return "OrderStatusUpdateDTO{status='" + status + "'}";
    }
} 