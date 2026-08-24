package uk.ac.rhul.group26.restaurant_menu_management.model;

import java.util.Date;

public class Notification {
    private Long id;
    private String title;
    private String message;
    private String type;
    private Date timestamp;
    private Long orderId;
    private boolean read;
    
    public Notification() {
    }
    
    public Notification(String title, String message, String type, Date timestamp, Long orderId, boolean read) {
        this.title = title;
        this.message = message;
        this.type = type;
        this.timestamp = timestamp;
        this.orderId = orderId;
        this.read = read;
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getTitle() {
        return title;
    }
    
    public void setTitle(String title) {
        this.title = title;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public String getType() {
        return type;
    }
    
    public void setType(String type) {
        this.type = type;
    }
    
    public Date getTimestamp() {
        return timestamp;
    }
    
    public void setTimestamp(Date timestamp) {
        this.timestamp = timestamp;
    }
    
    public Long getOrderId() {
        return orderId;
    }
    
    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }
    
    public boolean isRead() {
        return read;
    }
    
    public void setRead(boolean read) {
        this.read = read;
    }
} 