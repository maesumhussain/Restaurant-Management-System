function showCategory(category) {
    document.querySelectorAll('.menu-section').forEach(section => {
        section.classList.add('hidden');
    });

    document.getElementById(category).classList.remove('hidden');

    const sidebar = document.getElementById('sidebar');
    switch (category) {
        case 's1':
            sidebar.style.backgroundColor = 'rgb(255, 159, 28)';
            break;
        case 's2':
            sidebar.style.backgroundColor = 'rgb(253, 176, 58)';
            break;
        case 's3':
            sidebar.style.backgroundColor = 'rgb(252, 194, 88)';
            break;
        case 's4':
            sidebar.style.backgroundColor = 'rgb(251, 211, 118)';
            break;
        case 's5':
            sidebar.style.backgroundColor = 'rgb(250, 229, 149)';
            break;
    }
}

let cart = [];
let cartSidebarOpen = false;

function updateCartCount() {
    const cartCount = document.getElementById("cart-count");
    cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
}

function showCart() {
    const cartItemsList = document.getElementById("cart-items-list");
    cartItemsList.innerHTML = "";
    const cartTotal = document.getElementById("cart-total");

    cart.forEach((item, index) => {
        const li = document.createElement("li");
        const itemDetails = document.createElement("div");
        itemDetails.classList.add("cart-item-name");

        const dishName = document.createElement("span");
        dishName.textContent = item.name;
        dishName.classList.add("dish-name");

        const dishPrice = document.createElement("span");
        dishPrice.textContent = item.price;
        dishPrice.classList.add("dish-price");

        itemDetails.appendChild(dishName);
        itemDetails.appendChild(dishPrice);

        const quantityInput = document.createElement("input");
        quantityInput.type = "number";
        quantityInput.value = item.quantity;
        quantityInput.min = "1";
        quantityInput.classList.add("quantity-input");
        quantityInput.dataset.index = index;

        const removeButton = document.createElement("button");
        removeButton.textContent = "Remove";
        removeButton.classList.add("remove-from-cart");
        removeButton.dataset.index = index;

        li.appendChild(itemDetails);
        li.appendChild(quantityInput);
        li.appendChild(removeButton);
        cartItemsList.appendChild(li);
    });

    cartTotal.textContent = `${calculateTotal()}`;

    const cartSidebar = document.getElementById("cart-sidebar");
    cartSidebar.style.display = "block";
    setTimeout(() => {
        cartSidebar.style.right = "0";
    }, 10);
}

function calculateTotal() {
    return cart.reduce((total, item) => total + parseFloat(item.price.slice(1)) * item.quantity, 0).toFixed(2);
}

document.getElementById("cart-items-list").addEventListener("click", (event) => {
    if (event.target.classList.contains("remove-from-cart")) {
        event.stopPropagation();
        const index = event.target.dataset.index;
        cart.splice(index, 1);
        updateCartCount();
        showCart();
    }
});

document.getElementById("cart-items-list").addEventListener("input", (event) => {
    if (event.target.classList.contains("quantity-input")) {
        const index = event.target.dataset.index;
        const newQuantity = parseInt(event.target.value);

        if (newQuantity >= 1) {
            cart[index].quantity = newQuantity;
        } else {
            event.target.value = 1;
        }

        updateCartCount();
        showCart();
    }
});

document.querySelector(".cart").addEventListener("click", () => {
    if (cartSidebarOpen) {
        closeCart();
    } else {
        showCart();
    }
    cartSidebarOpen = !cartSidebarOpen;
});

function closeCart() {
    const cartSidebar = document.getElementById("cart-sidebar");
    cartSidebar.style.right = "-300px";
    setTimeout(() => {
        cartSidebar.style.display = "none";
    }, 300);
}

function renderMenuItems(menuItems) {
    const categories = {
        starter: 's1',
        main: 's2',
        side: 's3',
        dessert: 's4',
        beverage: 's5'
    };

    document.querySelectorAll('.menu-items-container').forEach(container => {
        container.innerHTML = '';
    });

    menuItems.forEach(item => {
        const categoryId = categories[item.category.toLowerCase()];
        if (!categoryId) {
            return;
        }

        const menuItemsContainer = document.querySelector(`#${categoryId} .menu-items-container`);
        if (!menuItemsContainer) {
            return;
        }

        const isAvailable = item.isAvailable !== undefined ? item.isAvailable :
            item.is_available !== undefined ? item.is_available :
                item.available !== undefined ? item.available : true;

        const menuItemHTML = `
            <div class="menu-item" data-menu-item-id="${item.id}" ${!isAvailable ? 'data-unavailable="true"' : ''}>
                <img src="../../../images/items/${item.name.toLowerCase().replace(/ /g, '-')}.jpg" class="dish-image" ${!isAvailable ? 'style="opacity: 0.5;"' : ''}>
                <div class="dish-content" ${!isAvailable ? 'style="opacity: 0.5;"' : ''}>
                    <p class="dish-name">${item.name}</p>
                    <p class="calories">${item.calories} kcal</p>
                    <p class="dish-description">${item.description}</p>
                    <div class="dish-footer">
                        <p class="price">£${item.price.toFixed(2)}</p>
                        <div class="icons">
                            ${item.vegetarian ? '<p class="icon veg">V</p>' : ''}
                            ${item.glutenFree ? '<p class="icon gluten-free">G</p>' : ''}
                        </div>
                    </div>
                </div>
                ${isAvailable ? '<div class="add-to-cart">+</div>' : '<div class="unavailable-label">Unavailable</div>'}
            </div>
        `;

        menuItemsContainer.insertAdjacentHTML('beforeend', menuItemHTML);
    });

    attachAddToCartListeners();
}

document.getElementById('sidebar').addEventListener('mouseover', () => {
    document.querySelectorAll('.menu-section').forEach(section => {
        section.classList.add('shifted');
    });
});

document.getElementById('sidebar').addEventListener('mouseout', () => {
    document.querySelectorAll('.menu-section').forEach(section => {
        section.classList.remove('shifted');
    });
});

function attachAddToCartListeners() {
    document.querySelectorAll(".add-to-cart").forEach(button => {
        button.addEventListener("click", function() {
            let item = this.parentElement;

            if (item.dataset.unavailable === "true") {
                return; 
            }

            let dishName = item.querySelector(".dish-name").textContent;
            let price = item.querySelector(".price").textContent;
            let menuItemId = item.dataset.menuItemId;

            let existingItem = cart.find(cartItem => cartItem.id === menuItemId);

            if (existingItem) {
                existingItem.quantity++;
            } else {
                let dish = {
                    id: menuItemId,
                    name: dishName,
                    price: price,
                    quantity: 1
                };
                cart.push(dish);
            }

            updateCartCount();
            if (cartSidebarOpen) {
                showCart();
            }

            button.classList.add('clicked');
            setTimeout(() => {
                button.classList.remove('clicked');
            }, 250);
        });
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    // Clear any existing tracking cart data to prevent order accumulation
    localStorage.removeItem("trackingOrderCart");
    
    // Check if we're returning from a successful payment
    const paymentCompleted = sessionStorage.getItem("paymentCompleted");
    
    if (paymentCompleted === "true") {
        // Reset the cart completely after payment
        cart = [];
        localStorage.removeItem("cart");
        sessionStorage.removeItem("previousCart");
        sessionStorage.removeItem("paymentCompleted");
        // Reset cart count in the UI
        updateCartCount();
    } else {
        const savedCart = localStorage.getItem("cart");
        if (savedCart) {
            cart = JSON.parse(savedCart);
            updateCartCount();
        } else {
            // Check if there was a previous cart in sessionStorage from completed order
            const previousCart = sessionStorage.getItem("previousCart");
            if (previousCart) {
                // Restore the cart for display purposes but clear it from sessionStorage
                cart = JSON.parse(previousCart);
                updateCartCount();
                sessionStorage.removeItem("previousCart");
                // Don't save to localStorage as this is just for display after payment
            }
        }
    }

    allMenuItems = await fetchMenuItems();

    showRecommendations = true;

    const menuItems = await fetchMenuItems();
    renderMenuItems(menuItems);

    document.querySelectorAll('.sidebar a').forEach(link => {
        link.addEventListener('click', async (event) => {
            event.preventDefault();
            const category = link.getAttribute('data-category');
            try {
                const response = await fetch(`${category}`);
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                const data = await response.json();
                renderMenuItems(data);
            } catch (error) {
                const categoryId = {
                    starter: 's1',
                    main: 's2',
                    side: 's3',
                    dessert: 's4',
                    beverage: 's5'
                }[category];
                document.getElementById(categoryId).classList.remove('hidden');
            }
        });
    });
    
    // Check for active order on page load
    await checkActiveOrder();
    
    // Add event listener for logout button
    document.getElementById('logout-btn').addEventListener('click', logout);
});

function applyFilters() {
    document.querySelectorAll('.menu-section').forEach(section => {
        const searchInput = section.querySelector('.menu-search');
        const vegCheckbox = section.querySelector('input[data-filter="veg"]');
        const glutenFreeCheckbox = section.querySelector('input[data-filter="gluten-free"]');
        const items = section.querySelectorAll('.menu-item');
        const noResultsMessage = section.querySelector('.no-results');

        let filterText = searchInput.value.toLowerCase();
        let vegetarianFilter = vegCheckbox.checked;
        let glutenFreeFilter = glutenFreeCheckbox.checked;
        let found = false;

        items.forEach(item => {
            let dishName = item.querySelector('.dish-name').textContent.toLowerCase();
            let isVegetarian = item.querySelector('.veg') !== null;
            let isGlutenFree = item.querySelector('.gluten-free') !== null;

            let matchesSearch = dishName.includes(filterText);
            let matchesVeg = vegetarianFilter ? isVegetarian : true;
            let matchesGlutenFree = glutenFreeFilter ? isGlutenFree : true;

            if (matchesSearch && matchesVeg && matchesGlutenFree) {
                item.style.display = "flex";
                found = true;
            } else {
                item.style.display = "none";
            }
        });

        if (found) {
            noResultsMessage.classList.add('hidden');
        } else {
            noResultsMessage.classList.remove('hidden');
        }
    });
}

document.querySelectorAll('.menu-section').forEach(section => {
    const searchInput = section.querySelector('.menu-search');
    const vegCheckbox = section.querySelector('input[data-filter="veg"]');
    const glutenFreeCheckbox = section.querySelector('input[data-filter="gluten-free"]');

    searchInput.addEventListener('input', applyFilters);
    vegCheckbox.addEventListener('change', applyFilters);
    glutenFreeCheckbox.addEventListener('change', applyFilters);
});

document.getElementById('contact-link').addEventListener('click', function(e) {
    e.preventDefault();
    localStorage.setItem('scrollToContact', 'true');
    window.location.href = this.getAttribute('href');
});

document.getElementById('dotw-link').addEventListener('click', function(e) {
    e.preventDefault();
    localStorage.setItem('scrollToDotw', 'true');
    window.location.href = this.getAttribute('href');
});

let allMenuItems = [];
let showRecommendations = true;

async function fetchMenuItems() {
    try {
        const response = await fetchWithAuth('/api/menu/items');
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        allMenuItems = data;
        return data;
    } catch (error) {
        console.error('Error fetching menu items:', error);
        return [];
    }
}

function showRecommendationPopup() {
    if (!showRecommendations || allMenuItems.length === 0) {
        proceedToCheckout();
        return;
    }

    const popup = document.getElementById('recommendation-popup');
    const container = document.getElementById('recommendation-items');
    container.innerHTML = '';

    const availableItems = allMenuItems.filter(item =>
        item.isAvailable !== undefined ? item.isAvailable :
            item.is_available !== undefined ? item.is_available :
                item.available !== undefined ? item.available : true
    );

    const shuffled = [...availableItems].sort(() => 0.5 - Math.random());
    const recommendations = shuffled.slice(0, 3);

    recommendations.forEach(item => {
        const itemHTML = `
            <div class="recommendation-item" data-menu-item-id="${item.id}">
                <img src="../../../images/items/${item.name.toLowerCase().replace(/ /g, '-')}.jpg" class="dish-image">
                <div class="dish-content">
                    <p class="dish-name">${item.name}</p>
                    <p class="calories">${item.calories} kcal</p>
                    <p class="dish-description">${item.description}</p>
                    <div class="dish-footer">
                        <p class="price">£${item.price.toFixed(2)}</p>
                        <div class="icons">
                            ${item.vegetarian ? '<p class="icon veg">V</p>' : ''}
                            ${item.glutenFree ? '<p class="icon gluten-free">G</p>' : ''}
                        </div>
                    </div>
                    <div class="add-to-cart">+</div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', itemHTML);
    });

    document.querySelectorAll('#recommendation-items .add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const itemElement = this.closest('.recommendation-item');
            const dishName = itemElement.querySelector('.dish-name').textContent;
            const price = itemElement.querySelector('.price').textContent;
            const menuItemId = itemElement.dataset.menuItemId;

            const existingItem = cart.find(item => item.id === menuItemId);

            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({
                    id: menuItemId,
                    name: dishName,
                    price: price,
                    quantity: 1
                });
            }

            updateCartCount();
            if (cartSidebarOpen) {
                showCart();
            }

            this.classList.add('clicked');
            setTimeout(() => {
                this.classList.remove('clicked');
            }, 250);
        });
    });

    popup.classList.remove('hidden');
    popup.style.display = 'flex';
}

document.getElementById("checkout-btn").addEventListener("click", function(event) {
    event.preventDefault();
    event.stopPropagation();

    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    if (showRecommendations && allMenuItems.length > 0) {
        showRecommendationPopup();
    } else {
        proceedToCheckout();
    }
});

function proceedToCheckout() {
    console.log("Saving cart to localStorage:", cart);
    localStorage.setItem("cart", JSON.stringify(cart));
    window.location.href = "cstmr-chkout/cstmr-chkout.html";
}

// Function to check if there's an active order and show/hide the track order button
async function checkActiveOrder() {
    const currentOrderId = sessionStorage.getItem('currentOrderId');
    const previousOrderId = localStorage.getItem('latestOrderId');
    const orderId = currentOrderId || previousOrderId;
    
    const trackOrderBtn = document.getElementById('track-order-btn');
    
    if (!orderId) {
        trackOrderBtn.classList.add('hidden');
        return;
    }
    
    try {
        // Check if the order exists and is in a trackable state
        const response = await fetchWithAuth(`/api/orders/${orderId}`);
        
        if (response.ok) {
            const orderData = await response.json();
            const trackableStatuses = ['PENDING', 'CONFIRMED', 'KITCHEN_CONFIRMED', 'PREPARING', 'READY'];
            
            if (trackableStatuses.includes(orderData.status) && !orderData.paid) {
                // Show the track order button for active, unpaid orders
                trackOrderBtn.classList.remove('hidden');
                
                // Store the order details for the tracking page
                localStorage.setItem('latestOrderId', orderId);
                
                // If we have cart items in sessionStorage, save them for the tracking page
                const cartItems = sessionStorage.getItem('currentOrderCart');
                if (cartItems) {
                    // Use sessionStorage instead of localStorage to prevent accumulation
                    sessionStorage.setItem('trackingOrderCart', cartItems);
                    // Remove the problematic localStorage version
                    localStorage.removeItem('trackingOrderCart');
                }
            } else if (trackableStatuses.includes(orderData.status) && orderData.paid) {
                // Show for paid orders that are still in process
                trackOrderBtn.classList.remove('hidden');
            } else {
                // Hide for completed/cancelled orders
                trackOrderBtn.classList.add('hidden');
                // Clear tracking data for completed orders
                localStorage.removeItem('trackingOrderCart');
                sessionStorage.removeItem('trackingOrderCart');
            }
        } else {
            // If order not found or error, hide the button
            trackOrderBtn.classList.add('hidden');
        }
    } catch (error) {
        console.error('Error checking active order:', error);
        trackOrderBtn.classList.add('hidden');
    }
}

document.getElementById("continue-checkout").addEventListener("click", function() {
    document.getElementById('recommendation-popup').classList.add('hidden');
    proceedToCheckout();
});

document.getElementById("close-popup").addEventListener("click", function() {
    document.getElementById('recommendation-popup').classList.add('hidden');
    showRecommendations = false;
});

document.getElementById("call-waiter-btn").addEventListener("click", function() {
    document.getElementById('call-waiter-popup').classList.remove('hidden');
    document.getElementById('call-waiter-popup').style.display = 'flex';
});

document.getElementById("close-waiter-popup").addEventListener("click", function() {
    document.getElementById('call-waiter-popup').classList.add('hidden');
});

document.getElementById("send-waiter-call").addEventListener("click", async function() {
    const tableNumberInput = document.getElementById('table-number');
    const messageInput = document.getElementById('waiter-message');
    
    const tableNumber = tableNumberInput.value.trim();
    const message = messageInput.value.trim();
    
    if (!tableNumber) {
        alert('Please enter your table number');
        return;
    }
    
    try {
        const notification = {
            title: `Table ${tableNumber} needs assistance`,
            message: message || 'Customer requested assistance',
            type: 'WAITER_CALL',
            timestamp: new Date(),
            read: false
        };
        
        const response = await fetch('/api/notifications/waiter', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(notification)
        });
        
        if (response.ok) {
            // Clear everything from popup content
            const popupContent = document.querySelector('#call-waiter-popup .popup-content');
            popupContent.innerHTML = '';
            
            // Create and show simple success message
            const successMessage = document.createElement('div');
            successMessage.className = 'call-waiter-success';
            successMessage.style.display = 'block';
            successMessage.innerHTML = `
                <i class="fas fa-check-circle" style="font-size: 48px; color: #4CAF50; margin-bottom: 20px;"></i>
                <h2>Request Sent!</h2>
                <p>A waiter will assist you shortly.</p>
            `;
            popupContent.appendChild(successMessage);
            
            // Reset form values for next time
            tableNumberInput.value = '';
            messageInput.value = '';
            
            // Auto close after 3 seconds
            setTimeout(() => {
                document.getElementById('call-waiter-popup').classList.add('hidden');
                
                // After popup is hidden, restore the original content for next time
                setTimeout(() => {
                    popupContent.innerHTML = `
                        <h2>Call Waiter</h2>
                        <p class="popup-subtitle">Please provide your table number and message</p>
                        <div class="call-waiter-form">
                            <div class="form-group">
                                <label for="table-number">Table Number:</label>
                                <input type="number" id="table-number" min="1" required>
                            </div>
                            <div class="form-group">
                                <label for="waiter-message">Message (Optional):</label>
                                <textarea id="waiter-message" placeholder="How can we help you?"></textarea>
                            </div>
                        </div>
                        <div class="popup-buttons">
                            <button id="send-waiter-call" class="checkout-btn">Call Waiter</button>
                            <button id="close-waiter-popup" class="close-btn">Cancel</button>
                        </div>
                    `;
                    
                    // Reattach event listeners
                    document.getElementById("send-waiter-call").addEventListener("click", this);
                    document.getElementById("close-waiter-popup").addEventListener("click", function() {
                        document.getElementById('call-waiter-popup').classList.add('hidden');
                    });
                }, 300);
            }, 3000);
        } else {
            throw new Error('Failed to send notification');
        }
    } catch (error) {
        console.error('Error calling waiter:', error);
        alert('There was an error sending your request. Please try again or ask for assistance.');
    }
});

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