window.menuItemsCache = {};

// Helper function to create a placeholder for deleted menu items
function createDeletedItemPlaceholder(menuItemId) {
    return {
        id: menuItemId,
        name: `Item #${menuItemId}`,
        price: 0,
        deleted: true
    };
}

// Initialize cache with known deleted menu items
function initMenuItemsCache() {
    // Initialize with known deleted menu items to prevent 404 errors
    if (!window.menuItemsCache) {
        window.menuItemsCache = {};
    }
    
    // Add known deleted menu item IDs
    const deletedMenuItemIds = [257, 258, 276];
    deletedMenuItemIds.forEach(id => {
        const notFoundKey = `notfound_${id}`;
        if (!window.menuItemsCache[notFoundKey]) {
            window.menuItemsCache[notFoundKey] = createDeletedItemPlaceholder(id);
        }
    });
}

window.notificationsCount = 0;

window.pollConfig = {
    enabled: true,
    interval: 15000,
    lastRefresh: null,
    refreshTimer: null
};

// Add styles for deleted menu items
const deletedItemsStyle = document.createElement('style');
deletedItemsStyle.textContent = `
    .deleted-item, .error-item {
        text-decoration: line-through;
        color: #999;
    }
    
    .deleted-item::after {
        content: " (deleted)";
        color: #f44336;
        font-size: 0.85em;
    }
    
    .error-item::after {
        content: " (unavailable)";
        color: #ff9800;
        font-size: 0.85em;
    }
    
    .deleted-menu-item, .error-menu-item {
        opacity: 0.7;
        background-color: #f9f9f9;
    }
`;
document.head.appendChild(deletedItemsStyle);

function initKitchenPage() {
    // Verify user access first
    verifyUserAccess(['ROLE_KITCHEN_STAFF', 'ROLE_MANAGER']).then(hasAccess => {
        if (!hasAccess) {
            return;
        }
        
        // Proceed with initialization if access is verified
        if (!window.menuItemsCache) {
            window.menuItemsCache = {};
        }
        
        // Initialize cache with known deleted menu items
        initMenuItemsCache();
        
        document.getElementById('refresh-orders-btn')?.addEventListener('click', function() {
            const activeTab = document.querySelector('#order-section .order-status-tabs .status-tab.active');
            if (activeTab) {
                const tabType = activeTab.id.replace('-tab', '');
                showRefreshIndicator('orders');
                fetchKitchenOrders(tabType);
            }
        });
        
        document.getElementById('refresh-in-progress-btn')?.addEventListener('click', function() {
            const activeTab = document.querySelector('#dashboard-section .order-status-tabs .status-tab.active');
            if (activeTab) {
                const tabType = activeTab.id.replace('-tab', '');
                showRefreshIndicator('dashboard');
                fetchInProgressOrders(tabType);
            }
        });

        document.getElementById('refresh-notifications-btn')?.addEventListener('click', function() {
            showRefreshIndicator('notifications');
            fetchNotifications();
        });
        
        const activeTab = document.querySelector('.order-status-tabs .status-tab.active');
        if (activeTab) {
            const tabType = activeTab.id.replace('-tab', '');
            setTimeout(() => {
                fetchKitchenOrders(tabType);
            }, 100);
        }
        
        setTimeout(() => {
            fetchInProgressOrders('confirmed');
        }, 100);

        setTimeout(() => {
            fetchNotifications();
        }, 100);
        
        startPolling();
    });
}

function startPolling() {

    if (window.pollConfig.refreshTimer) {
        clearInterval(window.pollConfig.refreshTimer);
    }
    
    window.pollConfig.refreshTimer = setInterval(() => {
        if (!window.pollConfig.enabled) return;
        
        const activeSection = document.querySelector('.section.active');
        if (activeSection) {
            if (activeSection.id === 'dashboard-section') {
                const activeTab = document.querySelector('#dashboard-section .order-status-tabs .status-tab.active');
                if (activeTab) {
                    const tabType = activeTab.id.replace('-tab', '');
                    showRefreshIndicator('dashboard');
                    fetchInProgressOrders(tabType);
                }
            } else if (activeSection.id === 'order-section') {
                const activeTab = document.querySelector('#order-section .order-status-tabs .status-tab.active');
                if (activeTab) {
                    const tabType = activeTab.id.replace('-tab', '');
                    showRefreshIndicator('orders');
                    fetchKitchenOrders(tabType);
                }
            } else if (activeSection.id === 'notification-section') {
                showRefreshIndicator('notifications');
                fetchNotifications();
            }
        }

        fetchNotificationsCount();
        
        window.pollConfig.lastRefresh = new Date();
        updateRefreshTimestamp();
    }, window.pollConfig.interval);
    
    showSuccessMessage('Auto-refresh enabled: Orders update every 15 seconds');
}

function showRefreshIndicator(section) {
    const btnId = section === 'orders' ? 'refresh-orders-btn' : section === 'dashboard' ? 'refresh-in-progress-btn' : 'refresh-notifications-btn';
    const refreshBtn = document.getElementById(btnId);
    
    if (refreshBtn) {
        const originalText = refreshBtn.innerHTML;
        refreshBtn.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> Refreshing...';
        refreshBtn.classList.add('refreshing');
        
        setTimeout(() => {
            refreshBtn.innerHTML = originalText;
            refreshBtn.classList.remove('refreshing');
        }, 1000);
    }
}

function updateRefreshTimestamp() {
    const timestampElements = document.querySelectorAll('.last-refresh-time');
    if (timestampElements.length > 0) {
        const timeString = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
        timestampElements.forEach(el => {
            el.textContent = timeString;
        });
    }
}

// Function to delete cookies
function deleteCookie(name) {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
}

// Logout function to clear auth cookies and redirect to landing page
function logout() {
    // Delete auth cookies
    deleteCookie('authToken');
    deleteCookie('userRole');
    
    // Redirect to landing page
    window.location.href = "/pages/landing/landing.html";
}

document.addEventListener('DOMContentLoaded', function() {
    // Add event listener for logout button
    document.getElementById('logout-btn').addEventListener('click', logout);
    
    initKitchenPage();
});

function showDashboard() {
    hideAllSections();
    document.getElementById('dashboard-section').classList.add('active');
    setActiveMenu('dashboard');
    
    const activeTab = document.querySelector('#dashboard-section .order-status-tabs .status-tab.active');
    if (activeTab) {
        const tabType = activeTab.id.replace('-tab', '');
        fetchInProgressOrders(tabType);
    }
}

function showOrder() {
    hideAllSections();
    document.getElementById('order-section').classList.add('active');
    setActiveMenu('order');
    
    const activeTab = document.querySelector('#order-section .order-status-tabs .status-tab.active');
    if (activeTab) {
        const tabType = activeTab.id.replace('-tab', '');
        fetchKitchenOrders(tabType);
    }
}

function showNotification() {
    hideAllSections();
    document.getElementById('notification-section').classList.add('active');
    setActiveMenu('notification');
}

function hideAllSections() {
    const sections = [
        'dashboard-section',
        'order-section',
        'notification-section',
    ];
    sections.forEach((section) => {
        document.getElementById(section).classList.remove('active');
    });
}

function setActiveMenu(menuId) {
    const menus = [
        'dashboard',
        'order',
        'notification',
    ];
    menus.forEach((menu) => {
        document.getElementById(menu).classList.remove('active');
    });
    document.getElementById(menuId).classList.add('active');
}

function switchOrderTab(tab) {

    const pendingTab = document.getElementById('pending-tab');
    const readyTab = document.getElementById('ready-tab');
    const allOrdersTab = document.getElementById('all-orders-tab');
    
    if (pendingTab) pendingTab.classList.remove('active');
    if (readyTab) readyTab.classList.remove('active');
    if (allOrdersTab) allOrdersTab.classList.remove('active');
    
    const selectedTab = document.getElementById(`${tab}-tab`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    fetchKitchenOrders(tab);
}

function showLoading() {
    const ordersList = document.getElementById('orders-list');
    
    if (!ordersList) {
        return;
    }
    
    ordersList.innerHTML = `
        <div class="loading-container">
            <div class="loading-spinner"></div>
            <p>Loading orders...</p>
        </div>
    `;
}

function showError(message) {
    const ordersList = document.getElementById('orders-list');
    
    if (!ordersList) {
        return;
    }
    
    ordersList.innerHTML = `
        <div class="error-container">
            <i class="fas fa-exclamation-circle"></i>
            <p>${message}</p>
            <button onclick="fetchKitchenOrders('pending')" class="retry-button">Retry</button>
        </div>
    `;
}

async function fetchKitchenOrders(statusFilter) {
    showLoading();
    try {
        const refreshTime = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
        updateRefreshTimestamp();
        
        const response = await fetch('/api/orders');
        if (!response.ok) {
            throw new Error('Failed to fetch orders');
        }
        const allOrders = await response.json();
        
        const nonCancelledOrders = allOrders.filter(order => order.status !== 'CANCELLED');
        
        let filteredOrders = nonCancelledOrders;
        if (statusFilter === 'pending') {
            filteredOrders = nonCancelledOrders.filter(order => 
                order.status === 'CONFIRMED');
        } else if (statusFilter === 'ready') {
            filteredOrders = nonCancelledOrders.filter(order => 
                order.status === 'READY');
        } else if (statusFilter === 'all') {
            filteredOrders = nonCancelledOrders;

            filteredOrders.sort((a, b) => {

                const statusPriority = {
                    'CONFIRMED': 1,
                    'KITCHEN_CONFIRMED': 2,
                    'PREPARING': 3,
                    'READY': 4,
                    'DELIVERED': 5
                };
                
                const priorityA = statusPriority[a.status] || 99;
                const priorityB = statusPriority[b.status] || 99;
                
                if (priorityA !== priorityB) {
                    return priorityA - priorityB;
                }
                
                return new Date(b.orderTime) - new Date(a.orderTime);
            });
        }
        
        await displayOrders(filteredOrders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        showError('Failed to load orders. Please try again.');
    }
}

async function displayOrders(orders) {
    const ordersList = document.getElementById('orders-list');
    
    if (!ordersList) {
        return;
    }
    
    if (!orders || orders.length === 0) {
        ordersList.innerHTML = `
            <div class="no-orders">
                <i class="fas fa-clipboard-list"></i>
                <p>No orders available at the moment</p>
            </div>
        `;
        return;
    }

    ordersList.innerHTML = ''; 

    const orderCardsPromises = orders.map(createOrderCard);
    const orderCards = await Promise.all(orderCardsPromises);
    
    orderCards.forEach(card => ordersList.appendChild(card));
}

async function createOrderCard(order) {
    const orderCard = document.createElement('div');
    orderCard.className = `order-card ${order.status.toLowerCase()}`;

    const orderTime = new Date(order.orderTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    // Improved elapsed time calculation
    let elapsedTime = 0;
    try {
        const orderDate = new Date(order.orderTime);
        const currentDate = new Date();
        // Ensure valid date before calculating
        if (!isNaN(orderDate.getTime())) {
            // Calculate difference in milliseconds and convert to minutes
            elapsedTime = Math.floor((currentDate - orderDate) / 60000);
            // Handle negative elapsed time (in case of clock sync issues)
            elapsedTime = Math.max(0, elapsedTime);
        }
    } catch (error) {
        console.error('Error calculating elapsed time:', error);
        elapsedTime = 0;
    }

    let itemsHtml = '';
    let totalItems = 0;
    let totalOrderValue = 0;

    if (order.orderItems && order.orderItems.length > 0) {
        const menuItemsPromises = order.orderItems.map(item =>
            fetchMenuItemDetails(item.menuItemId)
        );

        const menuItems = await Promise.all(menuItemsPromises);

        for (let i = 0; i < order.orderItems.length; i++) {
            const item = order.orderItems[i];
            const menuItem = menuItems[i];

            const itemName = menuItem?.deleted 
                ? `<span class="deleted-item">${menuItem.name}</span>` 
                : (menuItem?.error ? `<span class="error-item">${menuItem.name}</span>` : menuItem?.name || `Item #${item.menuItemId}`);
            const itemPrice = menuItem?.price || 0;
            const itemTotal = itemPrice * item.quantity;
            
            totalOrderValue += itemTotal;
            totalItems += item.quantity;
            
            itemsHtml += `
                <div class="order-item ${menuItem?.deleted ? 'deleted-menu-item' : menuItem?.error ? 'error-menu-item' : ''}">
                    <div class="item-details">
                        <span class="item-name">${itemName}</span>
                        <span class="item-price">£${itemPrice.toFixed(2)}</span>
                    </div>
                    <span class="item-quantity">x${item.quantity}</span>
                </div>
            `;
        }
    }

    // Define status icon mapping
    const statusIconMap = {
        'CONFIRMED': '<i class="fas fa-clipboard-list status-icon"></i>',
        'KITCHEN_CONFIRMED': '<i class="fas fa-clipboard-check status-icon"></i>', 
        'PREPARING': '<i class="fas fa-fire status-icon"></i>',
        'READY': '<i class="fas fa-utensils status-icon"></i>',
        'DELIVERED': '<i class="fas fa-check-double status-icon"></i>',
        'CANCELLED': '<i class="fas fa-ban status-icon"></i>',
        'PENDING': '<i class="fas fa-clock status-icon"></i>'
    };

    const statusIcon = statusIconMap[order.status] || '';

    let actionButtons = '';
    if (order.status === 'CONFIRMED') {
        actionButtons = `
            <div class="order-actions">
                <button onclick="confirmStatusUpdate(${order.id}, 'KITCHEN_CONFIRMED')" class="action-btn confirm-btn">
                    <i class="fas fa-check"></i> Confirm
                </button>
                <button onclick="cancelOrder(${order.id})" class="action-btn cancel-btn">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        `;
    } else if (order.status === 'KITCHEN_CONFIRMED') {
        actionButtons = `
            <div class="order-actions">
                <button onclick="confirmStatusUpdate(${order.id}, 'PREPARING')" class="action-btn start-btn">
                    <i class="fas fa-play"></i> Start Cooking
                </button>
                <button onclick="cancelOrder(${order.id})" class="action-btn cancel-btn">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        `;
    } else if (order.status === 'PREPARING') {
        actionButtons = `
            <div class="order-actions">
                <button onclick="confirmStatusUpdate(${order.id}, 'READY')" class="action-btn deliver-btn">
                    <i class="fas fa-check"></i> Ready for Pickup
                </button>
                <button onclick="cancelOrder(${order.id})" class="action-btn cancel-btn">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        `;
    } else if (order.status === 'READY') {
        actionButtons = `
            <div class="order-actions">
                <div class="status-badge ready">
                    <i class="fas fa-check-circle"></i> Ready for Pickup
                </div>
                <button onclick="cancelOrder(${order.id})" class="action-btn cancel-btn">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        `;
    } else if (order.status === 'DELIVERED') {
        actionButtons = `
            <div class="order-actions">
                <div class="status-badge delivered">
                    <i class="fas fa-check-double"></i> Delivered
                </div>
            </div>
        `;
    } else if (order.status === 'CANCELLED') {
        actionButtons = `
            <div class="order-actions">
                <div class="status-badge cancelled">
                    <i class="fas fa-ban"></i> Cancelled
                </div>
            </div>
        `;
    } else if (order.status === 'PENDING') {
        actionButtons = `
            <div class="order-actions">
                <div class="status-badge pending">
                    <i class="fas fa-clock"></i> Pending
                </div>
            </div>
        `;
    }

    orderCard.innerHTML = `
        <div class="order-header">
            <div class="order-details">
                <span class="order-id">Order #${order.id}</span>
                <span class="order-table">Table ${order.tableNumber}</span>
            </div>
            <div class="order-timing">
                <span class="order-time">${orderTime}</span>
                <span class="order-elapsed">Elapsed: ${elapsedTime} min</span>
            </div>
            <div class="order-status-icon">${statusIcon}</div>
        </div>
        <div class="order-items-summary">
            <div class="order-items">
                ${itemsHtml}
            </div>
            <div class="order-summary">
                <div class="summary-item">
                    <span>Total Items:</span>
                    <span>${totalItems}</span>
                </div>
                <div class="summary-item">
                    <span>Total Value:</span>
                    <span>£${totalOrderValue.toFixed(2)}</span>
                </div>
            </div>
        </div>
        ${actionButtons}
    `;

    return orderCard;
}

async function fetchMenuItemDetails(menuItemId) {
    // Check regular cache first
    if (window.menuItemsCache[menuItemId]) {
        return window.menuItemsCache[menuItemId];
    }
    
    // Check if this item was previously reported as not found
    const notFoundKey = `notfound_${menuItemId}`;
    if (window.menuItemsCache[notFoundKey]) {
        return window.menuItemsCache[notFoundKey];
    }

    try {
        const response = await fetch(`/api/menu/${menuItemId}`);

        if (!response.ok) {
            if (response.status === 404) {
                // Create a placeholder for deleted menu items
                const placeholderItem = createDeletedItemPlaceholder(menuItemId);
                
                // Cache this "not found" response to avoid repeated failed requests
                window.menuItemsCache[notFoundKey] = placeholderItem;
                
                return placeholderItem;
            }
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const menuItem = await response.json();
        window.menuItemsCache[menuItemId] = menuItem;
        return menuItem;
    } catch (error) {
        console.error(`Error fetching menu item #${menuItemId}:`, error);
        // Create a placeholder for error cases
        const errorItem = {
            id: menuItemId,
            name: `Item #${menuItemId} (Unavailable)`,
            price: 0,
            error: true
        };
        
        // Cache error responses to prevent repeated failed requests
        window.menuItemsCache[notFoundKey] = errorItem;
        return errorItem;
    }
}

function confirmStatusUpdate(orderId, newStatus) {
    let message;
    
    if (newStatus === 'PREPARING') {
        message = 'Are you sure you want to start preparing this order?';
    } else if (newStatus === 'KITCHEN_CONFIRMED') {
        message = 'Are you sure you want to confirm the order?';
    } else {
        message = 'Are you sure you want to mark this order as ready?';
    }
    
    if (confirm(message)) {
        updateOrderStatus(orderId, newStatus);
    }
}

async function cancelOrder(orderId) {
    if (!confirm('Are you sure you want to cancel this order?')) {
        return;
    }

    try {
        const response = await fetch(`/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'CANCELLED' })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        showSuccessMessage('Order cancelled successfully!');
        
        const activeTab = document.querySelector('.order-status-tabs .status-tab.active').id.replace('-tab', '');
        fetchKitchenOrders(activeTab);
    } catch (error) {
        console.error('Error cancelling order:', error);
        showError('Failed to cancel order. Please try again.');
    }
}

async function updateOrderStatus(orderId, newStatus) {
    try {
        const response = await fetch(`/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (!response.ok) {
            throw new Error('Failed to update order status');
        }

        let successMessage;
        if (newStatus === 'KITCHEN_CONFIRMED') {
            successMessage = 'Order confirmed successfully';
            sendNotificationToWaiter(orderId, 'Kitchen has confirmed your order', 'ORDER_KITCHEN_CONFIRMED');
        } else if (newStatus === 'PREPARING') {
            successMessage = 'Started preparing the order';
            sendNotificationToWaiter(orderId, 'Kitchen has started preparing your order', 'ORDER_PREPARING');
        } else if (newStatus === 'READY') {
            successMessage = 'Order marked as ready for pickup';
            sendNotificationToWaiter(orderId, 'Order is ready for pickup', 'ORDER_READY');
        } else {
            successMessage = `Order status updated to ${newStatus}`;
        }
        
        showSuccessMessage(successMessage);
        
        fetchKitchenOrders('pending');
        fetchKitchenOrders('ready');
        fetchInProgressOrders('confirmed');
        fetchInProgressOrders('preparing');
    } catch (error) {
        console.error('Error updating order status:', error);
        showError('Failed to update order status. Please try again.');
    }
}

async function sendNotificationToWaiter(orderId, messagePrefix, notificationType) {
    try {

        const orderResponse = await fetch(`/api/orders/${orderId}`);
        if (!orderResponse.ok) {
            throw new Error(`Failed to fetch order details: ${orderResponse.status}`);
        }
        
        const order = await orderResponse.json();
        const tableNumber = order.tableNumber;
        
        let message;
        let title;
        
        if (notificationType === 'ORDER_KITCHEN_CONFIRMED') {
            title = 'Order Confirmed by Kitchen';
            message = `Kitchen has confirmed order #${orderId} for Table ${tableNumber}`;
        } else if (notificationType === 'ORDER_PREPARING') {
            title = 'Order Being Prepared';
            message = `Kitchen has started cooking order #${orderId} for Table ${tableNumber}`;
        } else if (notificationType === 'ORDER_READY') {
            title = '🔔 FOOD READY FOR PICKUP 🔔';
            message = `⚠️ URGENT: Order #${orderId} for Table ${tableNumber} is ready for pickup! Please collect immediately.`;
        } else {
            title = messagePrefix;
            message = `${messagePrefix} #${orderId} for Table ${tableNumber}`;
        }
        
        const response = await fetch('/api/notifications/waiter', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: title,
                message: message,
                type: notificationType,
                orderId: orderId,
                timestamp: new Date().toISOString(),
                read: false
            })
        });
        
        if (!response.ok) {
            throw new Error(`Failed to send notification: ${response.status}`);
        }
        
        console.log('Notification sent to waiter staff');
    } catch (error) {
        console.error('Error sending notification to waiter:', error);
    }
}

function showSuccessMessage(message) {
    const notification = document.createElement('div');
    notification.className = 'success-notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

window.viewOrder = async function(orderId) {
    showOrder();
};

function switchInProgressTab(tab) {
    document.getElementById('confirmed-tab').classList.remove('active');
    document.getElementById('preparing-tab').classList.remove('active');
    document.getElementById(`${tab}-tab`).classList.add('active');
    
    document.getElementById('confirmed-orders-container').classList.remove('active');
    document.getElementById('preparing-orders-container').classList.remove('active');
    document.getElementById(`${tab}-orders-container`).classList.add('active');
    
    fetchInProgressOrders(tab);
}

async function fetchInProgressOrders(statusFilter) {
    const ordersList = document.getElementById('in-progress-orders-list');
    
    if (!ordersList) {
        return;
    }
    
    ordersList.innerHTML = `
        <div class="loading-container">
            <div class="loading-spinner"></div>
            <p>Loading ${statusFilter === 'preparing' ? 'preparing' : 'confirmed'} orders...</p>
        </div>
    `;
    
    updateRefreshTimestamp();
    
    try {
        const response = await fetch('/api/orders');
        if (!response.ok) {
            throw new Error('Failed to fetch orders');
        }
        const allOrders = await response.json();
        
        const nonCancelledOrders = allOrders.filter(order => order.status !== 'CANCELLED');
        
        let filteredOrders;
        if (statusFilter === 'confirmed') {
            filteredOrders = nonCancelledOrders.filter(order => 
                order.status === 'KITCHEN_CONFIRMED');
        } else if (statusFilter === 'preparing') {
            filteredOrders = nonCancelledOrders.filter(order => 
                order.status === 'PREPARING');
        } else {
            filteredOrders = nonCancelledOrders.filter(order => 
                order.status === 'KITCHEN_CONFIRMED');
        }
        
        if (!filteredOrders || filteredOrders.length === 0) {
            ordersList.innerHTML = `
                <div class="no-orders">
                    <i class="fas fa-clipboard-list"></i>
                    <p>No ${statusFilter === 'preparing' ? 'preparing' : 'confirmed'} orders at the moment</p>
                    <div class="refresh-info">Last refresh: <span class="last-refresh-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span></div>
                </div>
            `;
            return;
        }

        ordersList.innerHTML = '';

        const orderCardsPromises = filteredOrders.map(createOrderCard);
        const orderCards = await Promise.all(orderCardsPromises);
        
        orderCards.forEach(card => ordersList.appendChild(card));
        
        const refreshInfo = document.createElement('div');
        refreshInfo.className = 'refresh-info';
        refreshInfo.innerHTML = `Last refresh: <span class="last-refresh-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span>`;
        ordersList.appendChild(refreshInfo);
    } catch (error) {
        console.error('Error fetching in-progress orders:', error);
        ordersList.innerHTML = `
            <div class="error-container">
                <i class="fas fa-exclamation-circle"></i>
                <p>Failed to load orders. Please try again.</p>
                <button onclick="fetchInProgressOrders('${statusFilter}')" class="retry-button">Retry</button>
                <div class="refresh-info">Last attempted: <span class="last-refresh-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span></div>
            </div>
        `;
    }
}

async function fetchNotifications() {
    const notificationsContainer = document.getElementById('notifications-list');
    
    if (!notificationsContainer) {
        return;
    }
    
    notificationsContainer.innerHTML = `
        <div class="loading-container">
            <div class="loading-spinner"></div>
            <p>Loading notifications...</p>
        </div>
    `;
    
    try {
        const response = await fetch('/api/notifications/kitchen');
        
        if (!response.ok) {
            throw new Error(`Failed to fetch notifications: ${response.status}`);
        }
        
        const notifications = await response.json();
        displayNotifications(notifications);
        
        if (notifications.length > 0) {
            window.notificationsCount = 0;
            updateNotificationBadge();
        }
    } catch (error) {
        console.error('Error fetching notifications:', error);
        notificationsContainer.innerHTML = `
            <div class="error-container">
                <i class="fas fa-exclamation-circle"></i>
                <p>Failed to load notifications. Please try again.</p>
                <button onclick="fetchNotifications()" class="retry-button">Retry</button>
            </div>
        `;
    }
}

function displayNotifications(notifications) {
    const notificationsContainer = document.getElementById('notifications-list');
    
    if (!notificationsContainer) {
        return;
    }
    
    if (!notifications || notifications.length === 0) {
        notificationsContainer.innerHTML = `
            <div class="no-notifications">
                <i class="fas fa-bell-slash"></i>
                <p>No notifications at the moment</p>
            </div>
        `;
        return;
    }
    
    let notificationsHtml = `
        <div class="notifications-wrapper">
    `;
    
    notifications.forEach(notification => {
        const notificationTime = new Date(notification.timestamp).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
        
        let iconClass = 'bell';
        let additionalClass = '';
        
        if (notification.type === 'ORDER_CONFIRMED') {
            iconClass = 'check-circle';
        } else if (notification.type === 'ORDER_DELIVERED') {
            iconClass = 'check-double';
            additionalClass = 'delivered';
        } else if (notification.type === 'ORDER_KITCHEN_CONFIRMED') {
            iconClass = 'clipboard-check';
        } else if (notification.type === 'ORDER_PREPARING') {
            iconClass = 'fire';
        } else if (notification.type === 'ORDER_READY') {
            iconClass = 'utensils';
        }
        
        // Make sure notification.id exists and is properly passed
        const notificationId = notification.id || '';
        
        // Add checkmark for read notifications
        const readCheckmark = notification.read ? '<span class="read-checkmark"><i class="fas fa-check-circle"></i></span>' : '';
        
        notificationsHtml += `
            <div class="notification-item ${notification.read ? 'read' : 'unread'} ${additionalClass}" 
                data-id="${notificationId}" 
                data-read="${notification.read ? 'true' : 'false'}"
                ${notificationId ? `onclick="markNotificationAsRead('${notificationId}', event)"` : ''}>
                <div class="notification-header">
                    <div class="notification-icon">
                        <i class="fas fa-${iconClass}"></i>
                    </div>
                    <div class="notification-time">${notificationTime}</div>
                    ${readCheckmark}
                </div>
                <div class="notification-content">
                    <h3>${notification.title}</h3>
                    <p>${notification.message}</p>
                    ${notification.orderId ? `<button onclick="viewOrderAndMarkRead(${notification.orderId}, '${notificationId}', event)" class="view-order-btn"><i class="fas fa-eye"></i> View Order</button>` : ''}
                </div>
            </div>
        `;
    });
    
    notificationsHtml += `
        </div>
        <div class="refresh-info">Last refresh: <span class="last-refresh-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit', second: '2-digit'})}</span></div>
    `;
    
    notificationsContainer.innerHTML = notificationsHtml;
}

// Helper function to view order and mark notification as read
function viewOrderAndMarkRead(orderId, notificationId, event) {
    if (event) {
        event.stopPropagation();
    }
    
    // Only try to mark as read if we have a valid notification ID
    if (notificationId && notificationId !== 'undefined') {
        markNotificationAsRead(notificationId, event);
    }
    
    // View the order
    if (orderId) {
        viewOrder(orderId);
    }
}

// Function to mark a notification as read
async function markNotificationAsRead(notificationId, event) {
    // Stop the event from propagating if it's a click event
    if (event) {
        event.stopPropagation();
    }
    
    // Validate notificationId to prevent undefined errors
    if (!notificationId || notificationId === 'undefined') {
        console.error('Invalid notification ID:', notificationId);
        return false;
    }
    
    try {
        console.log('Marking notification as read:', notificationId);
        
        const response = await fetch(`/api/notifications/kitchen/${notificationId}/read`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Failed to mark notification as read: ${response.status}`);
        }
        
        // Update UI to show notification as read
        const notificationElem = document.querySelector(`.notification-item[data-id="${notificationId}"]`);
        if (notificationElem) {
            notificationElem.classList.remove('unread');
            notificationElem.classList.add('read');
            
            // Update the data attribute to prevent multiple calls
            notificationElem.setAttribute('data-read', 'true');
            
            // Add green checkmark if it doesn't exist
            if (!notificationElem.querySelector('.read-checkmark')) {
                const headerElem = notificationElem.querySelector('.notification-header');
                if (headerElem) {
                    const checkmark = document.createElement('span');
                    checkmark.className = 'read-checkmark';
                    checkmark.innerHTML = '<i class="fas fa-check-circle"></i>';
                    headerElem.appendChild(checkmark);
                }
            }
            
            // Visual feedback
            notificationElem.style.transition = 'all 0.3s ease';
            notificationElem.style.backgroundColor = '#f5f5f5';
        }
        
        // Update notification count
        fetchNotificationsCount();
        
        return true;
    } catch (error) {
        console.error('Error marking notification as read:', error);
        return false;
    }
}

async function fetchNotificationsCount() {
    try {
        const response = await fetch('/api/notifications/kitchen/unread');
        
        if (!response.ok) {
            throw new Error(`Failed to fetch notification count: ${response.status}`);
        }
        
        const count = await response.json();
        
        // Only show alerts for new notifications that haven't been seen before
        if (count > window.notificationsCount) {
            const newNotifications = count - window.notificationsCount;
            
            // Get the actual notifications to check if they're already read
            const notificationsResponse = await fetch('/api/notifications/kitchen');
            if (notificationsResponse.ok) {
                const notifications = await notificationsResponse.json();
                
                // Only count unread notifications that are new
                const unreadNewNotifications = notifications.filter(n => !n.read).slice(0, newNotifications);
                
                if (unreadNewNotifications.length > 0) {
                    showNewNotificationAlert(unreadNewNotifications.length);
                }
            } else {
                // Fallback if we can't check read status
                showNewNotificationAlert(newNotifications);
            }
        }
        
        window.notificationsCount = count;
        updateNotificationBadge();
    } catch (error) {
        console.error('Error fetching notification count:', error);
    }
}

function updateNotificationBadge() {
    const notificationIcon = document.querySelector('.fa-bell');
    
    if (!notificationIcon) {
        return;
    }
    
    const existingBadge = document.querySelector('.notification-badge');
    
    if (existingBadge) {
        if (window.notificationsCount > 0) {
            existingBadge.textContent = window.notificationsCount;
            existingBadge.style.display = 'flex';
        } else {
            existingBadge.style.display = 'none';
        }
    } else if (window.notificationsCount > 0) {
        const badge = document.createElement('span');
        badge.className = 'notification-badge';
        badge.textContent = window.notificationsCount;
        
        const iconContainer = notificationIcon.parentElement;
        iconContainer.style.position = 'relative';
        iconContainer.appendChild(badge);
    }
}

function showNewNotificationAlert(count) {
    showSuccessMessage(`${count} new ${count === 1 ? 'notification' : 'notifications'} received!`);
    
    // Play notification sound only for new unread notifications
    if (count > 0) {
        const audio = new Audio('/audio/notification.mp3');
        audio.play().catch(error => {
            console.warn('Could not play notification sound:', error);
        });
    }
}