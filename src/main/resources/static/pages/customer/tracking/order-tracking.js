document.addEventListener('DOMContentLoaded', async function() {
    const currentOrderId = sessionStorage.getItem('currentOrderId');
    const previousOrderId = localStorage.getItem('latestOrderId');
    const orderId = currentOrderId || previousOrderId;
    
    if (!orderId) {
        showNoOrderMessage();
        return;
    }
    
    try {
        await loadOrderDetails(orderId);
        // Set up periodic refresh
        setInterval(async () => {
            await loadOrderDetails(orderId);
        }, 30000); // Refresh every 30 seconds
    } catch (error) {
        console.error('Error loading order details:', error);
        showErrorMessage();
    }
});

async function loadOrderDetails(orderId) {
    try {
        // Fetch order details
        const response = await fetchWithAuth(`/api/orders/${orderId}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const orderData = await response.json();
        console.log('Order data:', orderData);
        
        // Display order details
        displayOrderInfo(orderData);
        
        // Display order items
        // For demo, use information from sessionStorage
        const orderCart = sessionStorage.getItem('currentOrderCart') || localStorage.getItem('trackingOrderCart');
        
        if (orderCart) {
            const cartItems = JSON.parse(orderCart);
            displayOrderItems(cartItems);
        } else {
            // If we don't have the cart items stored, try to get them from the order data
            if (orderData.orderItems && orderData.orderItems.length > 0) {
                // Fetch menu items to get names
                const menuResponse = await fetchWithAuth('/api/menu/items');
                if (menuResponse.ok) {
                    const menuItems = await menuResponse.json();
                    displayOrderItemsFromAPI(orderData.orderItems, menuItems);
                }
            }
        }
        
        // Update order status visualization
        updateOrderStatus(orderData.status);
    } catch (error) {
        console.error('Error in loadOrderDetails:', error);
        throw error;
    }
}

function displayOrderInfo(orderData) {
    document.getElementById('order-id').textContent = orderData.id;
    document.getElementById('table-number').textContent = orderData.tableNumber;
    
    // Format the date
    const orderDate = new Date(orderData.orderTime);
    const formattedDate = orderDate.toLocaleString();
    document.getElementById('order-time').textContent = formattedDate;
    
    document.getElementById('order-status').textContent = orderData.status;
    document.getElementById('payment-status').textContent = orderData.paid ? 'Paid' : 'Unpaid';
    
    // Set payment status color
    const paymentStatusElement = document.getElementById('payment-status');
    paymentStatusElement.style.color = orderData.paid ? 'green' : 'red';
}

function displayOrderItems(cartItems) {
    const orderItemsList = document.getElementById('order-items-list');
    orderItemsList.innerHTML = '';
    
    let total = 0;
    
    cartItems.forEach(item => {
        const row = document.createElement('tr');
        
        const itemPrice = parseFloat(item.price.slice(1));
        const subtotal = itemPrice * item.quantity;
        total += subtotal;
        
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>£${subtotal.toFixed(2)}</td>
        `;
        
        orderItemsList.appendChild(row);
    });
    
    document.getElementById('order-total').textContent = total.toFixed(2);
}

function displayOrderItemsFromAPI(orderItems, menuItems) {
    const orderItemsList = document.getElementById('order-items-list');
    orderItemsList.innerHTML = '';
    
    let total = 0;
    
    orderItems.forEach(item => {
        const row = document.createElement('tr');
        
        // Find the menu item to get the name
        const menuItem = menuItems.find(menu => menu.id === item.menuItemId);
        const itemName = menuItem ? menuItem.name : `Item #${item.menuItemId}`;
        
        const subtotal = item.totalPrice;
        total += subtotal;
        
        row.innerHTML = `
            <td>${itemName}</td>
            <td>${item.quantity}</td>
            <td>£${subtotal.toFixed(2)}</td>
        `;
        
        orderItemsList.appendChild(row);
    });
    
    document.getElementById('order-total').textContent = total.toFixed(2);
}

function updateOrderStatus(status) {
    // Reset all status steps
    document.querySelectorAll('.status-step').forEach(step => {
        step.classList.remove('active', 'completed');
    });
    
    const statusMapping = {
        'PENDING': 'status-pending',
        'CONFIRMED': 'status-confirmed',
        'KITCHEN_CONFIRMED': 'status-confirmed',
        'PREPARING': 'status-preparing',
        'READY': 'status-ready',
        'DELIVERED': 'status-delivered',
        'DONE': 'status-delivered'
    };
    
    const currentStatusId = statusMapping[status] || 'status-pending';
    const currentStatusIndex = getStatusIndex(currentStatusId);
    
    // Mark completed and active steps
    document.querySelectorAll('.status-step').forEach(step => {
        const stepIndex = getStatusIndex(step.id);
        if (stepIndex < currentStatusIndex) {
            step.classList.add('completed');
        } else if (stepIndex === currentStatusIndex) {
            step.classList.add('active');
        }
    });
}

function getStatusIndex(statusId) {
    const statusOrder = ['status-pending', 'status-confirmed', 'status-preparing', 'status-ready', 'status-delivered'];
    return statusOrder.indexOf(statusId);
}

function showNoOrderMessage() {
    const trackingContainer = document.querySelector('.tracking-container');
    trackingContainer.innerHTML = `
        <h1>No Active Order Found</h1>
        <div class="no-order-message">
            <p>You don't have any active orders to track.</p>
            <p>Please place an order from the menu to see your order status.</p>
            <a href="../cstmr-menu/111-cstmr-menu.html" class="btn-back">Back to Menu</a>
        </div>
    `;
    
    // Add some styling
    const style = document.createElement('style');
    style.innerHTML = `
        .no-order-message {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            text-align: center;
            margin-top: 20px;
        }
        .no-order-message p {
            margin-bottom: 15px;
            font-size: 18px;
        }
        .no-order-message .btn-back {
            display: inline-block;
            margin-top: 20px;
            padding: 10px 20px;
        }
    `;
    document.head.appendChild(style);
}

function showErrorMessage() {
    const trackingContainer = document.querySelector('.tracking-container');
    trackingContainer.innerHTML = `
        <h1>Error Loading Order</h1>
        <div class="error-message">
            <p>There was an error loading your order details.</p>
            <p>Please try again later or contact customer service.</p>
            <a href="../cstmr-menu/111-cstmr-menu.html" class="btn-back">Back to Menu</a>
        </div>
    `;
    
    // Add some styling
    const style = document.createElement('style');
    style.innerHTML = `
        .error-message {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            text-align: center;
            margin-top: 20px;
            border: 2px solid #ff6b6b;
        }
        .error-message p {
            margin-bottom: 15px;
            font-size: 18px;
            color: #ff6b6b;
        }
        .error-message .btn-back {
            display: inline-block;
            margin-top: 20px;
            padding: 10px 20px;
        }
    `;
    document.head.appendChild(style);
} 