package uk.ac.rhul.group26.restaurant_menu_management.dto;

import java.util.List;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public class OrderDTO {
    
    private Long customerId;

    @NotNull(message = "Table number cannot be null")
    @Min(value = 1, message = "Table number must be greater than 0")
    private Integer tableNumber;

    private Boolean paid = false;

    @NotEmpty(message = "Order must contain at least one item")
    @Valid
    private List<OrderItemDTO> orderItems;
    
    public OrderDTO() {
    }
    
    public OrderDTO(Long customerId, Integer tableNumber, List<OrderItemDTO> orderItems) {
        this.customerId = customerId;
        this.tableNumber = tableNumber;
        this.orderItems = orderItems;
        this.paid = false;
    }
    
    public Integer getTableNumber() {
        return tableNumber;
    }
    
    public void setTableNumber(Integer tableNumber) {
        this.tableNumber = tableNumber;
    }
    
    public Long getCustomerId() {
        return customerId;
    }
    
    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }
    
    public Boolean isPaid() {
        return paid;
    }
    
    public void setPaid(Boolean paid) {
        this.paid = paid;
    }
    
    public List<OrderItemDTO> getOrderItems() {
        return orderItems;
    }
    
    public void setOrderItems(List<OrderItemDTO> orderItems) {
        this.orderItems = orderItems;
    }
    
    public static class OrderItemDTO {
        private Long menuItemId;
        private String menuItemName;
        private Integer quantity;
        private Double totalPrice;
        
        public OrderItemDTO() {
        }
        
        public Long getMenuItemId() {
            return menuItemId;
        }
        
        public void setMenuItemId(Long menuItemId) {
            this.menuItemId = menuItemId;
        }
        
        public String getMenuItemName() {
            return menuItemName;
        }
        
        public void setMenuItemName(String menuItemName) {
            this.menuItemName = menuItemName;
        }
        
        public Integer getQuantity() {
            return quantity;
        }
        
        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }
        
        public Double getTotalPrice() {
            return totalPrice;
        }
        
        public void setTotalPrice(Double totalPrice) {
            this.totalPrice = totalPrice;
        }
    }
}