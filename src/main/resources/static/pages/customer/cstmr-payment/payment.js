document.addEventListener('DOMContentLoaded', function() {
    const orderId = sessionStorage.getItem("currentOrderId");
    const tableNumber = sessionStorage.getItem("tableNumber");
    const orderTotal = sessionStorage.getItem("orderTotal");
    
    console.log("Payment page loaded with order:", orderId);
    console.log("Table number:", tableNumber);
    console.log("Order total:", orderTotal);
    
    if (!orderId) {
        showError("No active order found. Please return to the menu and try again.");
        return;
    }
    
    // Display order information
    document.getElementById("order-id").textContent = orderId;
    document.getElementById("table-number").textContent = tableNumber || "Not specified";
    document.getElementById("order-total").textContent = orderTotal || "£0.00";
    
    // Add input formatting for card number and detect card type
    document.getElementById('card-number').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        let formattedValue = '';
        
        for (let i = 0; i < value.length; i++) {
            if (i > 0 && i % 4 === 0) {
                formattedValue += ' ';
            }
            formattedValue += value[i];
        }
        
        e.target.value = formattedValue;
        
        // Detect card type
        detectCardType(value);
    });
    
    // Format expiry date (MM/YY)
    document.getElementById('expiry-date').addEventListener('input', function(e) {
        let value = e.target.value.replace(/[^0-9]/g, '');
        
        if (value.length > 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        
        e.target.value = value;
    });
    
    // Handle payment submission
    document.getElementById("payment-form").addEventListener("submit", function(event) {
        event.preventDefault();
        processPayment();
    });
    
    // Handle cancel button
    document.getElementById("cancel-payment").addEventListener("click", function() {
        if (confirm("Are you sure you want to cancel this payment? Your order will not be processed.")) {
            window.location.href = "../cstmr-menu/111-cstmr-menu.html";
        }
    });
});

function detectCardType(cardNumber) {
    // Reset all card icons
    document.querySelectorAll('.card-icon').forEach(icon => {
        icon.classList.remove('active');
    });
    
    if (!cardNumber) return;
    
    // Simple card detection based on beginning numbers
    // Visa: Starts with 4
    // Mastercard: Starts with 51-55 or 2221-2720
    // American Express: Starts with 34 or 37
    
    if (cardNumber.startsWith('4')) {
        document.querySelector('.card-icon.visa').classList.add('active');
    } else if (
        (cardNumber.startsWith('5') && parseInt(cardNumber.substr(1, 1)) >= 1 && parseInt(cardNumber.substr(1, 1)) <= 5) ||
        (cardNumber.startsWith('2') && 
            ((parseInt(cardNumber.substr(0, 4)) >= 2221 && parseInt(cardNumber.substr(0, 4)) <= 2720)))
    ) {
        document.querySelector('.card-icon.mastercard').classList.add('active');
    } else if (cardNumber.startsWith('34') || cardNumber.startsWith('37')) {
        document.querySelector('.card-icon.amex').classList.add('active');
    }
}

async function processPayment() {
    const orderId = sessionStorage.getItem("currentOrderId");
    if (!orderId) {
        showError("No active order found.");
        return;
    }
    
    // Basic form validation
    const cardNumber = document.getElementById("card-number").value;
    const cardName = document.getElementById("card-name").value;
    const expiryDate = document.getElementById("expiry-date").value;
    const cvv = document.getElementById("cvv").value;
    
    if (!cardNumber || !cardName || !expiryDate || !cvv) {
        showError("Please fill in all payment details.");
        return;
    }
    
    // Show processing message
    const processingMessage = document.createElement("div");
    processingMessage.className = "processing-message";
    processingMessage.innerHTML = `
        <div class="spinner"></div>
        <p>Processing payment...</p>
    `;
    document.body.appendChild(processingMessage);
    
    try {
        console.log(`Updating order ${orderId} payment status to paid`);
        
        // Create the exact structure expected by OrderPaidUpdateDTO
        const paidUpdateDTO = {
            paid: true
        };
        
        console.log("Sending payment update:", JSON.stringify(paidUpdateDTO));
        
        // First check the current status
        const getResponse = await fetchWithAuth(`/api/orders/${orderId}`, {
            method: 'GET'
        });
        
        if (getResponse.ok) {
            const orderData = await getResponse.json();
            console.log("Current order status before payment:", orderData);
        }
        
        // Update the order payment status using OrderPaidUpdateDTO
        const response = await fetchWithAuth(`/api/orders/${orderId}/paid`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(paidUpdateDTO)
        });
        
        console.log("Payment update response status:", response.status);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error("Error response:", errorText);
            throw new Error(`Failed to update payment status: ${response.status}`);
        }
        
        // Try to parse the response
        let result;
        try {
            result = await response.json();
            console.log("Payment update result:", result);
        } catch (e) {
            console.log("No JSON response from payment update");
        }
        
        // Verify the order was updated correctly
        const verifyResponse = await fetchWithAuth(`/api/orders/${orderId}`, {
            method: 'GET'
        });
        
        if (verifyResponse.ok) {
            const updatedOrder = await verifyResponse.json();
            console.log("Order status after payment:", updatedOrder);
            console.log("Order paid status is now:", updatedOrder.paid);
        }
        
        // Store cart data in sessionStorage before clearing localStorage
        const currentCart = localStorage.getItem("cart");
        sessionStorage.setItem("previousCart", currentCart);
        localStorage.removeItem("cart");
        
        // Set a flag indicating payment was completed
        sessionStorage.setItem("paymentCompleted", "true");
        
        // Show success message and redirect
        document.body.removeChild(processingMessage);
        showSuccess("Payment successful! Redirecting to menu...");
        
        setTimeout(() => {
            window.location.href = "../cstmr-menu/111-cstmr-menu.html";
        }, 3000);
        
    } catch (error) {
        document.body.removeChild(processingMessage);
        console.error("Payment error:", error);
        showError("Payment failed: " + error.message);
    }
}

function showError(message) {
    const errorMessage = document.createElement("div");
    errorMessage.className = "error-message";
    errorMessage.textContent = message;
    
    const existingError = document.querySelector(".error-message");
    if (existingError) {
        existingError.remove();
    }
    
    document.getElementById("payment-form").prepend(errorMessage);
    
    setTimeout(() => {
        errorMessage.classList.add("fade-out");
        setTimeout(() => {
            if (errorMessage.parentNode) {
                errorMessage.parentNode.removeChild(errorMessage);
            }
        }, 500);
    }, 5000);
}

function showSuccess(message) {
    const successMessage = document.createElement("div");
    successMessage.className = "success-message";
    successMessage.innerHTML = `
        <div class="success-icon">✓</div>
        <p>${message}</p>
    `;
    document.body.appendChild(successMessage);
} 