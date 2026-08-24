function loadCart() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const cartBody = document.getElementById("cart-body");
    const totalPriceElement = document.getElementById("total-price");
    let total = 0;

    cartBody.innerHTML = "";

    cart.forEach((item, index) => {
        let subtotal = parseFloat(item.price.slice(1)) * item.quantity;
        total += subtotal;

        const row = document.createElement("tr");
        row.dataset.index = index;
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.price}</td>
            <td>
                <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-index="${index}">
            </td>
            <td>£${subtotal.toFixed(2)}</td>
            <td>
                <button class="remove-btn" data-index="${index}">Remove</button>
            </td>
        `;
        cartBody.appendChild(row);
    });

    totalPriceElement.textContent = `Total: £${total.toFixed(2)}`;
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', function() {
            const index = this.dataset.index;
            const newQuantity = parseInt(this.value);

            if (newQuantity >= 1) {
                cart[index].quantity = newQuantity;
                localStorage.setItem("cart", JSON.stringify(cart));
                loadCart(); 
            } else {
                this.value = cart[index].quantity;
            }
        });
    });

    document.querySelectorAll('.remove-btn').forEach(button => {
        button.addEventListener('click', function() {
            const index = this.dataset.index;
            cart.splice(index, 1);
            localStorage.setItem("cart", JSON.stringify(cart));
            loadCart();
        });
    });
}

async function submitOrder() {
    const tableNumber = document.getElementById("table-number").value;
    
    if (!tableNumber) {
        alert("Please select a table number from the dropdown.");
        return;
    }

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    try {
        console.log("Preparing to submit order...");
        console.log("Table number:", tableNumber);
        console.log("Cart items:", cart);

        const orderData = {
            tableNumber: parseInt(tableNumber),
            paid: false, 
            orderItems: cart.map(item => ({
                menuItemId: item.id,
                quantity: item.quantity,
                specialInstructions: item.specialInstructions || ""
            }))
        };

        console.log("Sending order data:", orderData);

        const response = await fetchWithAuth('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        console.log("Response status:", response.status);
        const result = await response.json();
        console.log("Order submission result:", result);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        sessionStorage.setItem("currentOrderId", result.id);
        sessionStorage.setItem("tableNumber", tableNumber);
        
        // Save the order ID for tracking
        localStorage.setItem("latestOrderId", result.id);
        
        // Make a copy of the cart in sessionStorage before potentially clearing localStorage
        sessionStorage.setItem("currentOrderCart", JSON.stringify(cart));
        
        // Store cart for the tracking page - but use sessionStorage instead of localStorage
        sessionStorage.setItem("trackingOrderCart", JSON.stringify(cart));
        // Remove the problematic localStorage key that's causing the accumulation
        localStorage.removeItem("trackingOrderCart");
        
        // Calculate and save the total order amount
        const total = cart.reduce((sum, item) => {
            return sum + (parseFloat(item.price.slice(1)) * item.quantity);
        }, 0);
        sessionStorage.setItem("orderTotal", `£${total.toFixed(2)}`);

        const confirmationDiv = document.createElement('div');
        confirmationDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background-color: #4CAF50;
            color: white;
            padding: 20px;
            border-radius: 5px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            z-index: 1000;
            text-align: center;
        `;
        confirmationDiv.innerHTML = `
            <h2>Order Placed Successfully!</h2>
            <p>Order ID: ${result.id}</p>
            <p>Table: ${result.tableNumber}</p>
            <p>Status: ${result.status}</p>
            <p>Payment Status: ${result.paid ? 'Paid' : 'Unpaid'}</p>
            <p>Redirecting to payment...</p>
        `;
        document.body.appendChild(confirmationDiv);

        // Don't remove from localStorage until payment is confirmed
        localStorage.setItem("cart", JSON.stringify(cart));
        
        // Redirect to the payment page
        setTimeout(() => {
            window.location.href = "../../cstmr-payment/payment.html";
        }, 3000);

    } catch (error) {
        console.error('Error submitting order:', error);
        alert("Failed to submit order. Please try again.");
    }
}

async function confirmPayment() {
    console.log("Processing payment...");
    
    const orderId = sessionStorage.getItem("currentOrderId");
    if (!orderId) {
        alert("No active order found to process payment.");
        return;
    }
    
    try {
        console.log(`Updating order ${orderId} payment status to paid`);
        
        // Create the exact structure expected by OrderPaidUpdateDTO
        const paidUpdate = {
            paid: true
        };
        
        console.log("Sending payment update data:", JSON.stringify(paidUpdate));
        
        // First, try to get the current order status
        const getResponse = await fetchWithAuth(`/api/orders/${orderId}`, {
            method: 'GET'
        });
        
        if (getResponse.ok) {
            const orderData = await getResponse.json();
            console.log("Current order status:", orderData);
        }
        
        // Now update the payment status
        const response = await fetchWithAuth(`/api/orders/${orderId}/paid`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(paidUpdate)
        });
        
        console.log("Payment update response status:", response.status);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error("Error response:", errorText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        console.log("Payment confirmation result:", result);
        
        // Verify the order was updated
        const verifyResponse = await fetchWithAuth(`/api/orders/${orderId}`, {
            method: 'GET'
        });
        
        if (verifyResponse.ok) {
            const updatedOrder = await verifyResponse.json();
            console.log("Updated order status:", updatedOrder);
            console.log("Order paid status is now:", updatedOrder.paid);
        }
        
        // Store cart data in sessionStorage before clearing localStorage
        const currentCart = localStorage.getItem("cart");
        sessionStorage.setItem("previousCart", currentCart);
        
        // Save the order ID for tracking purposes
        localStorage.setItem("latestOrderId", orderId);
        
        // Use sessionStorage instead of localStorage for the tracking cart
        sessionStorage.setItem("trackingOrderCart", currentCart);
        // Remove the problematic localStorage key that's causing the accumulation
        localStorage.removeItem("trackingOrderCart");
        
        // Clear cart from localStorage
        localStorage.removeItem("cart");
        
        // Set a flag indicating payment was completed
        sessionStorage.setItem("paymentCompleted", "true");
        
        const paymentConfirmation = document.createElement('div');
        paymentConfirmation.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background-color: #4CAF50;
            color: white;
            padding: 20px;
            border-radius: 5px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            z-index: 1000;
            text-align: center;
        `;
        paymentConfirmation.innerHTML = `
            <h2>Payment Successful!</h2>
            <p>Your order has been paid for.</p>
            <p>Redirecting to menu...</p>
        `;
        document.body.appendChild(paymentConfirmation);
        
        sessionStorage.removeItem("currentOrderId");
        
        setTimeout(() => {
            window.location.href = "../111-cstmr-menu.html";
        }, 3000);
        
    } catch (error) {
        console.error('Error processing payment:', error);
        alert("Failed to process payment. Please try again.");
    }
}

document.addEventListener('DOMContentLoaded', function() {
    loadCart();
    
    const confirmPaymentButton = document.getElementById('confirm-payment-btn');
    if (confirmPaymentButton) {
        confirmPaymentButton.addEventListener('click', confirmPayment);
    } else {
        console.warn("Payment button not found in the DOM");
    }
});

function goBackToMenu() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    localStorage.setItem("cart", JSON.stringify(cart));
    window.location.href = "../111-cstmr-menu.html";
}