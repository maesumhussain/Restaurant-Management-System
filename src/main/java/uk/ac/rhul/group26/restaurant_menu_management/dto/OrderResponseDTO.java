package uk.ac.rhul.group26.restaurant_menu_management.dto;

import java.time.LocalDateTime;
import java.util.List;

public class OrderResponseDTO {
    private Long id;
    private Long customerId;
    private int tableNumber;
    private String status;
    private boolean paid;
    private LocalDateTime orderTime;
    private List<OrderItemResponseDTO> items;
    
    
    public OrderResponseDTO() {}
    
    public OrderResponseDTO(Long id, Long customerId, int tableNumber, 
                           String status, LocalDateTime orderTime, boolean paid) {
        this.id = id;
        this.customerId = customerId;
        this.tableNumber = tableNumber;
        this.status = status;
        this.orderTime = orderTime;
        this.paid = paid;
    }
    
    public static class OrderItemResponseDTO {
        private Long id;
        private Long menuItemId;
        private int quantity;
        private double totalPrice;
        
        
        public OrderItemResponseDTO() {}
        
        public OrderItemResponseDTO(Long id, Long menuItemId, int quantity, double totalPrice) {
            this.id = id;
            this.menuItemId = menuItemId;
            this.quantity = quantity;
            this.totalPrice = totalPrice;
        }
        
        public Long getId() {
            return id;
        }
        
        public void setId(Long id) {
            this.id = id;
        }
        
        public Long getMenuItemId() {
            return menuItemId;
        }
        
        public void setMenuItemId(Long menuItemId) {
            this.menuItemId = menuItemId;
        }
        
        public int getQuantity() {
            return quantity;
        }
        
        public void setQuantity(int quantity) {
            this.quantity = quantity;
        }
        
        public double getTotalPrice() {
            return totalPrice;
        }
        
        public void setTotalPrice(double totalPrice) {
            this.totalPrice = totalPrice;
        }
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Long getCustomerId() {
        return customerId;
    }
    
    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }
    
    public int getTableNumber() {
        return tableNumber;
    }
    
    public void setTableNumber(int tableNumber) {
        this.tableNumber = tableNumber;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public boolean isPaid() {
        return paid;
    }
    
    public void setPaid(boolean paid) {
        this.paid = paid;
    }
    
    public LocalDateTime getOrderTime() {
        return orderTime;
    }
    
    public void setOrderTime(LocalDateTime orderTime) {
        this.orderTime = orderTime;
    }
    
    public List<OrderItemResponseDTO> getItems() {
        return items;
    }
    
    public void setItems(List<OrderItemResponseDTO> items) {
        this.items = items;
    }
}