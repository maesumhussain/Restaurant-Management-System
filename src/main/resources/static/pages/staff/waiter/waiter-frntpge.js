// Helper function for authenticated fetch requests
async function fetchWithAuth(url, options = {}) {
    try {
        // Add default credentials if not specified
        if (!options.credentials) {
            options.credentials = 'include';
        }
        
        // Ensure headers exist
        if (!options.headers) {
            options.headers = {};
        }
        
        // Get CSRF token if available (for POST, PUT, DELETE requests)
        const csrfToken = document.querySelector('meta[name="_csrf"]')?.getAttribute('content');
        const csrfHeader = document.querySelector('meta[name="_csrf_header"]')?.getAttribute('content');
        
        if (csrfToken && csrfHeader && ['POST', 'PUT', 'DELETE'].includes(options.method)) {
            options.headers[csrfHeader] = csrfToken;
        }
        
        // Add Accept header if not specified
        if (!options.headers['Accept']) {
            options.headers['Accept'] = 'application/json';
        }
        
        console.log(`Fetching ${url} with options:`, options);
        return fetch(url, options);
    } catch (error) {
        console.error(`Error in fetchWithAuth for ${url}:`, error);
        throw error;
    }
}

window.pollConfig = {
    enabled: true,
    interval: 15000, 
    lastRefresh: null,
    refreshTimer: null
};

window.notificationsCount = 0;

const style = document.createElement('style');
style.textContent = `
    .order-status-tabs {
        display: flex;
        gap: 10px;
        margin-bottom: 20px;
    }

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

    .status-tab {
        padding: 10px 20px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 8px;
        background-color: #f5f5f5;
        color: #666;
        transition: all 0.3s ease;
    }

    .status-tab.active {
        background-color: #2196f3;
        color: white;
    }

    .status-tab:hover {
        background-color: #e0e0e0;
    }

    .status-tab.active:hover {
        background-color: #1976d2;
    }

    .orders-grid {
        display: none;
    }

    .orders-grid.active {
        display: grid;
    }

    .order-actions {
        display: flex;
        gap: 10px;
        margin-top: 15px;
        padding-top: 15px;
        border-top: 1px solid #eee;
    }

    .confirm-btn, .cancel-btn, .deliver-btn {
        padding: 8px 16px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 8px;
        transition: all 0.3s ease;
    }

    .confirm-btn {
        background-color: #4CAF50;
        color: white;
    }

    .confirm-btn:hover {
        background-color: #45a049;
    }

    .cancel-btn {
        background-color: #f44336;
        color: white;
    }

    .cancel-btn:hover {
        background-color: #da190b;
    }

    .deliver-btn {
        background-color: #2196f3;
        color: white;
    }

    .deliver-btn:hover {
        background-color: #1976d2;
    }

    .order-card {
        background: white;
        border-radius: 8px;
        padding: 15px;
        margin: 10px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        transition: all 0.3s ease;
    }

    .order-card.pending {
        border-left: 4px solid #ff9800;
    }

    .order-card.confirmed {
        border-left: 4px solid #4CAF50;
    }

    .order-card.kitchen_confirmed {
        border-left: 4px solid #8BC34A;
    }
    
    .order-card.preparing {
        border-left: 4px solid #FF5722;
    }

    .order-card.ready {
        border-left: 4px solid #2196f3;
    }

    .order-card.cancelled {
        border-left: 4px solid #f44336;
        opacity: 0.7;
    }

    .order-card.delivered {
        border-left: 4px solid #9c27b0;
        opacity: 0.8;
    }
    
    /* Status badges for order cards */
    .status-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 6px 12px;
        border-radius: 4px;
        font-size: 0.9em;
        font-weight: bold;
        margin-right: 10px;
        color: white;
    }
    
    .status-badge i {
        margin-right: 5px;
    }
    
    .status-badge.pending {
        background-color: #ff9800;
    }
    
    .status-badge.confirmed {
        background-color: #4CAF50;
    }
    
    .status-badge.kitchen_confirmed {
        background-color: #8BC34A;
    }
    
    .status-badge.preparing {
        background-color: #FF5722;
    }
    
    .status-badge.ready {
        background-color: #2196F3;
    }
    
    .status-badge.delivered {
        background-color: #9c27b0;
    }
    
    .status-badge.cancelled {
        background-color: #f44336;
    }
`;
document.head.appendChild(style);

const errorStyle = document.createElement('style');
errorStyle.textContent = `
    .error-message {
        text-align: center;
        padding: 2rem;
        background-color: #fff3f3;
        border: 1px solid #ffcdd2;
        border-radius: 8px;
        margin: 1rem;
    }

    .error-message i {
        font-size: 2rem;
        color: #f44336;
        margin-bottom: 1rem;
    }

    .error-message h3 {
        color: #d32f2f;
        margin-bottom: 0.5rem;
    }

    .error-message p {
        color: #666;
        margin-bottom: 1rem;
    }

    .retry-btn {
        padding: 8px 16px;
        background-color: #2196f3;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        transition: background-color 0.3s;
    }

    .retry-btn:hover {
        background-color: #1976d2;
    }

    .retry-btn i {
        color: white;
        font-size: 1rem;
    }
`;
document.head.appendChild(errorStyle);

const tableStyle = document.createElement('style');
tableStyle.textContent = `
    .table-card {
        background: white;
        border-radius: 8px;
        padding: 15px;
        margin: 10px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        transition: all 0.3s ease;
    }

    .table-card.occupied {
        border-left: 4px solid #f44336;
    }

    .table-card.available {
        border-left: 4px solid #4CAF50;
    }

    .table-status-tabs {
        display: flex;
        gap: 10px;
        margin-bottom: 20px;
    }

    .table-container {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 20px;
        padding: 20px;
    }

    .table-container:not(.active) {
        display: none;
    }
    
    .paid-status {
        color: #4CAF50;
        font-weight: bold;
    }
    
    .unpaid-status {
        color: #f44336;
        font-weight: bold;
    }
    
    .paid-btn {
        background-color: #ffb300;
        color: white;
    }
    
    .paid-btn:hover {
        background-color: #ffa000;
    }
`;
document.head.appendChild(tableStyle);

// Global variables
let orders = [];
let menuItemsCache = {};
let currentOrderTab = 'pending';
let tables = [];
let currentTableTab = 'all';
let allMenuItems = [];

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
    // Known deleted menu items
    const knownDeletedItems = [257, 258, 276];
    
    // Pre-populate cache with placeholders for these items
    knownDeletedItems.forEach(id => {
        const notFoundKey = `notfound_${id}`;
        menuItemsCache[notFoundKey] = createDeletedItemPlaceholder(id);
    });
}

function setActiveMenu(menuId) {
    const menus = [
        'menu',
        'order',
        'table',
        'notification',
        'upselling',
    ];
    menus.forEach((menu) => {
        document.getElementById(menu).classList.remove('active');
    });
    document.getElementById(menuId).classList.add('active');
}

function showModifySection() {
    document.getElementById('menu-items-container').style.display = 'block';
    document.getElementById('modify-menu-section').style.display = 'block';
    document.getElementById('add-menu-section').style.display = 'none';
    document.getElementById('view-menu-section').style.display = 'none';
    setActiveChoiceButton('modify-choice');
    fetchAllMenuItems();
}

function showViewSection() {
    document.getElementById('menu-items-container').style.display = 'none';
    document.getElementById('modify-menu-section').style.display = 'none';
    document.getElementById('add-menu-section').style.display = 'none';
    document.getElementById('view-menu-section').style.display = 'block';
    setActiveChoiceButton('view-choice');
}

async function fetchAllMenuItems() {
    try {
        console.log("Fetching all menu items...");
        
        const response = await fetchWithAuth('http://localhost:8080/api/menu/items', {
            credentials: 'include'
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Failed to fetch menu items:", errorText);
            throw new Error(`Server responded with status: ${response.status}`);
        }

        const menuItems = await response.json();
        console.log("Menu items fetched:", menuItems);
        allMenuItems = menuItems; // Store the menu items in the global variable
        createMenuItemsTable(menuItems);
        return menuItems;
    } catch (error) {
        console.error("Error fetching menu items:", error);
        const menuListContainer = document.getElementById('menu-items-container');
        if (menuListContainer) {
            menuListContainer.innerHTML = `
                <div class="error-message">
                    Failed to load menu items. Error: ${error.message}
                    <button onclick="fetchAllMenuItems()">Try Again</button>
                </div>
            `;
        }
        return [];
    }
}

function showError(message) {
    const notification = document.createElement('div');
    notification.className = 'error-notification';
    notification.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);

    setTimeout(() => notification.remove(), 5000);
}

function createMenuItemsTable(menuItems) {
    let menuListContainer = document.getElementById('menu-items-container');
    if (!menuListContainer) {
        menuListContainer = document.createElement('div');
        menuListContainer.id = 'menu-items-container';
        const updateMenuSection = document.getElementById('update-menu-section');
        updateMenuSection.insertBefore(menuListContainer, updateForm);
    }

    let tableHTML = `
        <h3>Select a Menu Item to Update</h3>
        <table id="menu-items-table" class="menu-items-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Available</th>
                    <th>SELECT</th>
                    <th>DELETE</th>
                </tr>
            </thead>
            <tbody>
    `;

    if (menuItems && menuItems.length > 0) {
        menuItems.forEach(item => {
            tableHTML += `
                <tr>
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>£${item.price ? item.price.toFixed(2) : '0.00'}</td>
                    <td>${item.category || ''}</td>
                    <td>${
                (item.isAvailable !== undefined) ? (item.isAvailable ? 'Yes' : 'No') :
                    (item.is_available !== undefined) ? (item.is_available ? 'Yes' : 'No') :
                        (item.available !== undefined) ? (item.available ? 'Yes' : 'No') :
                            'Unknown'
            }</td>
                    <td>
                        <button onclick="selectMenuItemForUpdate(${item.id})" style="padding: 8px 12px; border: none; border-radius: 6px; font-family: 'Bungee', cursive; font-size: 14px; cursor: pointer; transition: all 0.3s ease; margin: 0 5px; background-color: dodgerblue; color: white;">Select</button>
                    </td>
                    <td>
                        <button onclick="deleteMenuItem(${item.id})" style="padding: 8px 12px; border: none; border-radius: 6px; font-family: 'Bungee', cursive; font-size: 14px; cursor: pointer; transition: all 0.3s ease; margin: 0 5px; background-color: darkred; color: white;">Delete</button>
                    </td>
                </tr>
            `;
        });
    } else {
        tableHTML += '<tr><td colspan="6">No menu items found</td></tr>';
    }

    tableHTML += `
            </tbody>
        </table>
        <div class="back-to-top-container">
            <button onclick="scrollToTop()" class="back-to-top-btn">
                <i class="fas fa-arrow-up"></i> Back to Top
            </button>
        </div>
    `;

    menuListContainer.innerHTML = tableHTML;
}

function scrollToTop() {
    const menuSection = document.getElementById('menu-section');
    if (menuSection) {
        menuSection.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

async function selectMenuItemForUpdate(itemId) {
    try {
        const response = await fetchWithAuth(`http://localhost:8080/api/menu/${itemId}`, {
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`);
        }

        const menuItem = await response.json();
        console.log("Menu item data received:", menuItem);

        document.getElementById('item-id').value = menuItem.id;
        document.getElementById('name').value = menuItem.name || '';
        document.getElementById('price').value = menuItem.price || 0;
        document.getElementById('description').value = menuItem.description || '';
        document.getElementById('calories').value = menuItem.calories || 0;

        document.getElementById('is-available').checked = menuItem.available || false;

        document.getElementById('is-vegetarian').checked =
            menuItem.isVegetarian !== undefined ? menuItem.isVegetarian :
                menuItem.vegetarian || false;

        document.getElementById('is-gluten-free').checked =
            menuItem.isGlutenFree !== undefined ? menuItem.isGlutenFree :
                menuItem.glutenFree || false;

        console.log("Setting availability to:", menuItem.available);
        console.log("Setting vegetarian to:",
            menuItem.isVegetarian !== undefined ? menuItem.isVegetarian : menuItem.vegetarian);
        console.log("Setting glutenFree to:",
            menuItem.isGlutenFree !== undefined ? menuItem.isGlutenFree : menuItem.glutenFree);

        document.getElementById('category').value = (menuItem.category || 'starter').toLowerCase();

        document.getElementById('update-menu-form').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error("Error fetching menu item details:", error);
        alert(`Failed to load details for menu item #${itemId}. Error: ${error.message}`);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const updateForm = document.getElementById('update-menu-form');
    if (updateForm) {
        updateForm.addEventListener('submit', function(event) {
            event.preventDefault();
            updateMenuItem();
        });
    }
});

async function updateMenuItem() {
    const itemId = document.getElementById('item-id').value;

    if (!itemId) {
        alert('Please select a menu item to update');
        return;
    }

    try {
        const updatedItem = {
            id: parseInt(itemId),
            name: document.getElementById('name').value,
            price: parseFloat(document.getElementById('price').value),
            description: document.getElementById('description').value,
            isAvailable: document.getElementById('is-available').checked,
            calories: parseInt(document.getElementById('calories').value),
            isVegetarian: document.getElementById('is-vegetarian').checked,
            isGlutenFree: document.getElementById('is-gluten-free').checked,
            category: document.getElementById('category').value
        };

        const response = await fetch(`http://localhost:8080/api/menu/${itemId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updatedItem)
        });

        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`);
        }

        const iframe = document.querySelector('#view-menu-section iframe');
        if (iframe) {
            iframe.src = iframe.src.split('?')[0] + '?t=' + Date.now();
        }

        await fetchAllMenuItems();
        showSuccessMessage('Menu item updated successfully!');
    } catch (error) {
        console.error("Error updating menu item:", error);
        showError(`Failed to update menu item: ${error.message}`);
    }
}

function showAddSection() {
    document.getElementById('menu-items-container').style.display = 'none';
    document.getElementById('modify-menu-section').style.display = 'none';
    document.getElementById('add-menu-section').style.display = 'block';
    document.getElementById('view-menu-section').style.display = 'none';
    setActiveChoiceButton('add-choice');
}

async function addMenuItem() {
    try {
        // Add validation for category
        const category = document.getElementById('new-category').value;
        if (!category || category === "") {
            alert('Please select a valid category for the menu item');
            return;
        }

        const formData = new FormData();
        const imageInput = document.getElementById('new-image');

        const menuItemJson = JSON.stringify({
            name: document.getElementById('new-name').value,
            price: parseFloat(document.getElementById('new-price').value),
            production_cost: 0,
            description: document.getElementById('new-description').value,
            available: document.getElementById('new-is-available').checked,
            calories: parseInt(document.getElementById('new-calories').value),
            vegetarian: document.getElementById('new-is-vegetarian').checked,
            glutenFree: document.getElementById('new-is-gluten-free').checked,
            category: category
        });

        console.log("Sending JSON:", menuItemJson);

        formData.append('item', new Blob([menuItemJson], {
            type: 'application/json'
        }));

        if (imageInput.files[0]) {
            formData.append('image', imageInput.files[0]);
        }

        for (var pair of formData.entries()) {
            console.log(pair[0] + ': ' + pair[1]);
        }

        const response = await fetchWithAuth('http://localhost:8080/api/menu', {
            method: 'POST',
            body: formData
        });

        const responseText = await response.text();
        console.log("Response:", responseText);

        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}, message: ${responseText}`);
        }

        const addedItem = JSON.parse(responseText);
        console.log("Menu item added successfully:", addedItem);

        const iframe = document.querySelector('#view-menu-section iframe');
        if (iframe) {
            iframe.src = iframe.src;
        }

        document.getElementById('add-menu-form').reset();
        fetchAllMenuItems();
    } catch (error) {
        console.error("Error adding menu item:", error);
        alert(`Failed to add menu item. Error: ${error.message}`);
    }
}

async function deleteMenuItem(itemId) {
    if (confirm("Are you sure you want to delete this menu item?")) {
        try {
            const response = await fetchWithAuth(`http://localhost:8080/api/menu/${itemId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`Server responded with status: ${response.status}`);
            }

            const iframe = document.querySelector('#view-menu-section iframe');
            if (iframe) {
                iframe.src = iframe.src;
            }

            fetchAllMenuItems();
        } catch (error) {
            console.error("Error deleting menu item:", error);
            alert(`Failed to delete menu item. Error: ${error.message}`);
        }
    }
}

function setActiveChoiceButton(buttonId) {
    const choiceButtons = [
        'add-choice',
        'view-choice',
        'modify-choice'
    ];

    choiceButtons.forEach((btn) => {
        const element = document.getElementById(btn);
        if (element) {
            element.classList.remove('active');
        }
    });

    const activeButton = document.getElementById(buttonId);
    if (activeButton) {
        activeButton.classList.add('active');
    }
}

async function fetchOrders() {
    const refreshButton = document.getElementById('refresh-orders-btn');

    try {
        if (refreshButton) {
            refreshButton.classList.add('loading');
            refreshButton.disabled = true;
        }

        console.log("Fetching orders...");
        const response = await fetch('http://localhost:8080/api/orders');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        orders = await response.json();
        console.log("Received orders:", orders);
        
        displayOrders();
        
        updateRefreshTimestamp();
        
        const pendingContainer = document.getElementById('pending-orders-container');
        const readyContainer = document.getElementById('ready-orders-container');
        
        [pendingContainer, readyContainer].forEach(container => {
            if (container && container.children.length > 0) {
                const refreshInfo = document.createElement('div');
                refreshInfo.className = 'refresh-info';
                refreshInfo.innerHTML = `Last refresh: <span class="last-refresh-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span>`;
                container.appendChild(refreshInfo);
            }
        });
    } catch (error) {
        console.error("Error fetching orders:", error);
        const pendingContainer = document.getElementById('pending-orders-container');
        const readyContainer = document.getElementById('ready-orders-container');
        
        if (pendingContainer) {
            pendingContainer.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Error Loading Orders</h3>
                    <p>${error.message}</p>
                    <button onclick="fetchOrders()" class="retry-btn">
                        <i class="fas fa-sync"></i> Retry
                    </button>
                    <div class="refresh-info">Last attempted: <span class="last-refresh-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span></div>
                </div>
            `;
        }
        
        if (readyContainer) {
            readyContainer.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Error Loading Orders</h3>
                    <p>${error.message}</p>
                    <button onclick="fetchOrders()" class="retry-btn">
                        <i class="fas fa-sync"></i> Retry
                    </button>
                    <div class="refresh-info">Last attempted: <span class="last-refresh-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span></div>
                </div>
            `;
        }
    } finally {
        if (refreshButton) {
            refreshButton.classList.remove('loading');
            refreshButton.disabled = false;
        }
    }
}

// Function to display orders based on current tab
async function displayOrders() {
    const pendingContainer = document.getElementById('pending-orders-container');
    const readyContainer = document.getElementById('ready-orders-container');
    const allOrdersContainer = document.getElementById('all-orders-container');
    
    if (!pendingContainer || !readyContainer || !allOrdersContainer) {
        console.error("Order containers not found!");
        return;
    }

    let filteredOrders;
    let targetContainer;
    
    if (currentOrderTab === 'pending') {
        filteredOrders = orders.filter(order => order.status === 'PENDING');
        targetContainer = pendingContainer;
    } else if (currentOrderTab === 'ready') {
        filteredOrders = orders.filter(order => order.status === 'READY');
        targetContainer = readyContainer;
    } else if (currentOrderTab === 'all') {
        filteredOrders = [...orders];
        filteredOrders.sort((a, b) => {
            const statusPriority = {
                'PENDING': 1,
                'CONFIRMED': 2,
                'KITCHEN_CONFIRMED': 3,
                'PREPARING': 4,
                'READY': 5,
                'DELIVERED': 6,
                'CANCELLED': 7
            };
            
            const priorityA = statusPriority[a.status] || 99;
            const priorityB = statusPriority[b.status] || 99;
            
            if (priorityA !== priorityB) {
                return priorityA - priorityB;
            }
            
            return new Date(b.orderTime) - new Date(a.orderTime);
        });
        targetContainer = allOrdersContainer;
    }

    targetContainer.innerHTML = '';

    if (filteredOrders.length === 0) {
        targetContainer.innerHTML = `
            <div class="no-orders">
                <i class="fas fa-box-open"></i>
                <h3>No ${currentOrderTab === 'pending' ? 'Pending' : currentOrderTab === 'ready' ? 'Ready' : 'Available'} Orders</h3>
                <p>Try refreshing the page</p>
            </div>
        `;
        return;
    }

    const orderCardsPromises = filteredOrders.map(createOrderCard);
    const orderCards = await Promise.all(orderCardsPromises);

    orderCards.forEach(card => targetContainer.appendChild(card));
}

// Function for creating order cards
async function createOrderCard(order) {
    const orderCard = document.createElement('div');
    orderCard.className = `order-card`;
    
    // Add status-specific class
    if (order.status) {
        orderCard.classList.add(order.status.toLowerCase());
    }

    const orderTime = new Date(order.orderTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    const elapsedTime = Math.floor((new Date() - new Date(order.orderTime)) / 60000);

    // Define status icon mapping
    const statusIconMap = {
        'PENDING': '<i class="fas fa-clock status-icon"></i>',
        'CONFIRMED': '<i class="fas fa-clipboard-list status-icon"></i>',
        'KITCHEN_CONFIRMED': '<i class="fas fa-clipboard-check status-icon"></i>', 
        'PREPARING': '<i class="fas fa-fire status-icon"></i>',
        'READY': '<i class="fas fa-utensils status-icon"></i>',
        'DELIVERED': '<i class="fas fa-check-double status-icon"></i>',
        'CANCELLED': '<i class="fas fa-ban status-icon"></i>',
        'PAID': '<i class="fas fa-cash-register status-icon"></i>'
    };

    const statusIcon = statusIconMap[order.status] || '';
    
    let itemsHtml = '';
    let totalItems = 0;
    let totalOrderValue = 0;
    
    console.log("Table number for order #" + order.id + ":", order.tableNumber);
    let tableNumber = order.tableNumber;
    
    if (tableNumber < -10000) {
        tableNumber = Math.abs(tableNumber % 100); 
    }
    
    if (!tableNumber || tableNumber <= 0) {
        tableNumber = 'Unknown';
    }

    if (order.orderItems && order.orderItems.length > 0) {
        const menuItemsPromises = order.orderItems.map(item =>
            fetchMenuItemDetails(item.menuItemId)
        );

        const menuItems = await Promise.all(menuItemsPromises);

        for (let i = 0; i < order.orderItems.length; i++) {
            const item = order.orderItems[i];
            const menuItem = menuItems[i];

            const itemName = menuItem ? menuItem.name : `Item #${item.menuItemId}`;
            const itemPrice = menuItem ? menuItem.price : 0;
            const itemTotal = itemPrice * item.quantity;
            
            totalOrderValue += itemTotal;
            totalItems += item.quantity;

            itemsHtml += `
                <div class="order-item">
                    <div class="item-details">
                        <span class="item-name">${itemName}</span>
                        <span class="item-price">£${itemPrice.toFixed(2)}</span>
                    </div>
                    <span class="item-quantity">x${item.quantity}</span>
                </div>
            `;
        }
    }

    let actionButtons = '';
    if (order.status === 'PENDING') {
        actionButtons = `
            <div class="order-actions">
                <button onclick="confirmOrder(${order.id})" class="action-btn confirm-btn">
                    <i class="fas fa-check"></i> Confirm
                </button>
                <button onclick="cancelOrder(${order.id})" class="action-btn cancel-btn">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        `;
    } else if (order.status === 'READY') {
        actionButtons = `
            <div class="order-actions">
                <button onclick="deliverOrder(${order.id})" class="action-btn deliver-btn">
                    <i class="fas fa-utensils"></i> Deliver
                </button>
                <button onclick="cancelOrder(${order.id})" class="action-btn cancel-btn">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        `;
    } else if (order.status === 'DELIVERED') {
        actionButtons = `
            <div class="order-actions">
                <button onclick="markAsPaid(${order.id})" class="action-btn complete-btn">
                    <i class="fas fa-cash-register"></i> Mark as Paid
                </button>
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
    } else if (order.status === 'PAID') {
        actionButtons = `
            <div class="order-actions">
                <div class="status-badge paid">
                    <i class="fas fa-check-circle"></i> Paid
                </div>
            </div>
        `;
    } else {
        // For other statuses like CONFIRMED, KITCHEN_CONFIRMED, PREPARING
        const statusText = formatStatus(order.status);
        const statusIcon = getStatusIcon(order.status);
        
        actionButtons = `
            <div class="order-actions">
                <div class="status-badge ${order.status.toLowerCase()}">
                    ${statusIcon} ${statusText}
                </div>
                <button onclick="cancelOrder(${order.id})" class="action-btn cancel-btn">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        `;
    }

    orderCard.innerHTML = `
        <div class="order-header">
            <div class="order-details">
                <span class="order-id">Order #${order.id}</span>
                <span class="order-table">Table ${tableNumber}</span>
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

// Helper functions for order status
function getStatusIcon(status) {
    switch(status) {
        case 'PENDING': return '<i class="fas fa-clock status-icon"></i>';
        case 'CONFIRMED': return '<i class="fas fa-clipboard-list status-icon"></i>';
        case 'KITCHEN_CONFIRMED': return '<i class="fas fa-clipboard-check status-icon"></i>';
        case 'PREPARING': return '<i class="fas fa-fire status-icon"></i>';
        case 'READY': return '<i class="fas fa-utensils status-icon"></i>';
        case 'DELIVERED': return '<i class="fas fa-check-double status-icon"></i>';
        case 'CANCELLED': return '<i class="fas fa-ban status-icon"></i>';
        case 'PAID': return '<i class="fas fa-cash-register status-icon"></i>';
        default: return '';
    }
}

function formatStatus(status) {
    switch(status) {
        case 'PENDING': return 'Pending';
        case 'CONFIRMED': return 'Confirmed';
        case 'KITCHEN_CONFIRMED': return 'Kitchen Confirmed';
        case 'PREPARING': return 'Preparing';
        case 'READY': return 'Ready';
        case 'DELIVERED': return 'Delivered';
        case 'CANCELLED': return 'Cancelled';
        case 'PAID': return 'Paid';
        default: return status;
    }
}

// Function to fetch menu item details with caching
async function fetchMenuItemDetails(menuItemId) {
    // Check normal cache first
    if (menuItemsCache[menuItemId]) {
        return menuItemsCache[menuItemId];
    }
    
    // Check if this item was previously reported as not found
    const notFoundKey = `notfound_${menuItemId}`;
    if (menuItemsCache[notFoundKey]) {
        return menuItemsCache[notFoundKey];
    }

    try {
        const response = await fetchWithAuth(`http://localhost:8080/api/menu/${menuItemId}`);

        if (!response.ok) {
            if (response.status === 404) {
                // Create a placeholder for deleted menu items
                const placeholderItem = createDeletedItemPlaceholder(menuItemId);
                
                // Cache this "not found" response to avoid repeated failed requests
                menuItemsCache[notFoundKey] = placeholderItem;
                
                return placeholderItem;
            }
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const menuItem = await response.json();
        menuItemsCache[menuItemId] = menuItem;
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
        menuItemsCache[notFoundKey] = errorItem;
        return errorItem;
    }
}

// Order tab switching function
function switchOrderTab(tab) {
    currentOrderTab = tab;
    
    document.getElementById('pending-tab').classList.toggle('active', tab === 'pending');
    document.getElementById('ready-tab').classList.toggle('active', tab === 'ready');
    document.getElementById('all-orders-tab').classList.toggle('active', tab === 'all');
    
    document.getElementById('pending-orders-container').classList.toggle('active', tab === 'pending');
    document.getElementById('ready-orders-container').classList.toggle('active', tab === 'ready');
    document.getElementById('all-orders-container').classList.toggle('active', tab === 'all');
    
    displayOrders();
}

function showMenu() {
    hideAllSections();
    
    // Display the menu section and its components
    const menuSection = document.getElementById('menu-section');
    if (menuSection) menuSection.style.display = 'block';
    
    const modifyMenuSection = document.getElementById('modify-menu-section');
    if (modifyMenuSection) modifyMenuSection.style.display = 'block';
    
    const menuItemsContainer = document.getElementById('menu-items-container');
    if (menuItemsContainer) menuItemsContainer.style.display = 'block';
    
    const viewMenuSection = document.getElementById('view-menu-section');
    if (viewMenuSection) viewMenuSection.style.display = 'none';
    
    const addMenuSection = document.getElementById('add-menu-section');
    if (addMenuSection) addMenuSection.style.display = 'none';
    
    // Set active sidebar link if it exists
    const menuLink = document.querySelector('.sidebar-link[data-section="menu"]');
    if (menuLink) menuLink.classList.add('active');
    
    // Set active choice button and fetch menu items
    setActiveChoiceButton('modify-choice');
    fetchAllMenuItems();
}

function showOrder() {
    hideAllSections();
    
    const orderSection = document.getElementById('order-section');
    if (orderSection) orderSection.style.display = 'block';
    
    const orderLink = document.querySelector('.sidebar-link[data-section="order"]');
    if (orderLink) orderLink.classList.add('active');
    
    fetchOrders();
}

function showTable() {
    hideAllSections();
    
    const tableSection = document.getElementById('table-section');
    if (tableSection) tableSection.style.display = 'block';
    
    const tableLink = document.querySelector('.sidebar-link[data-section="table"]');
    if (tableLink) tableLink.classList.add('active');
    
    fetchTables();
}

function showNotification() {
    hideAllSections();
    
    const notificationSection = document.getElementById('notification-section');
    if (notificationSection) notificationSection.style.display = 'block';
    
    const notificationLink = document.querySelector('.sidebar-link[data-section="notification"]');
    if (notificationLink) notificationLink.classList.add('active');
    
    fetchNotifications();
}

function showUpselling() {
    hideAllSections();
    
    const upsellingSection = document.getElementById('upselling-section');
    if (upsellingSection) upsellingSection.style.display = 'block';
    
    const upsellingLink = document.querySelector('.sidebar-link[data-section="upselling"]');
    if (upsellingLink) upsellingLink.classList.add('active');
}

function hideAllSections() {
    const sections = [
        'menu-section',
        'order-section',
        'table-section',
        'notification-section',
        'upselling-section',
    ];
    sections.forEach((section) => {
        const el = document.getElementById(section);
        if (el) {
            el.style.display = 'none';
            el.classList.remove('active');
        }
    });
    
    // Reset active sidebar links
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.classList.remove('active');
    });
}

function setActiveMenu(menuId) {
    const menus = [
        'menu',
        'order',
        'table',
        'notification',
        'upselling',
    ];
    menus.forEach((menu) => {
        document.getElementById(menu).classList.remove('active');
    });
    document.getElementById(menuId).classList.add('active');
}

function showModifySection() {
    document.getElementById('menu-items-container').style.display = 'block';
    document.getElementById('modify-menu-section').style.display = 'block';
    document.getElementById('add-menu-section').style.display = 'none';
    document.getElementById('view-menu-section').style.display = 'none';
    setActiveChoiceButton('modify-choice');
    fetchAllMenuItems();
}

function showViewSection() {
    document.getElementById('menu-items-container').style.display = 'none';
    document.getElementById('modify-menu-section').style.display = 'none';
    document.getElementById('add-menu-section').style.display = 'none';
    document.getElementById('view-menu-section').style.display = 'block';
    setActiveChoiceButton('view-choice');
}

async function fetchAllMenuItems() {
    try {
        console.log("Fetching all menu items...");
        
        const response = await fetchWithAuth('http://localhost:8080/api/menu/items', {
            credentials: 'include'
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Failed to fetch menu items:", errorText);
            throw new Error(`Server responded with status: ${response.status}`);
        }

        const menuItems = await response.json();
        console.log("Menu items fetched:", menuItems);
        allMenuItems = menuItems; // Store the menu items in the global variable
        createMenuItemsTable(menuItems);
        return menuItems;
    } catch (error) {
        console.error("Error fetching menu items:", error);
        const menuListContainer = document.getElementById('menu-items-container');
        if (menuListContainer) {
            menuListContainer.innerHTML = `
                <div class="error-message">
                    Failed to load menu items. Error: ${error.message}
                    <button onclick="fetchAllMenuItems()">Try Again</button>
                </div>
            `;
        }
        return [];
    }
}

function createMenuItemsTable(menuItems) {
    let menuListContainer = document.getElementById('menu-items-container');
    if (!menuListContainer) {
        console.warn('Menu items container not found, creating a new one.');
        menuListContainer = document.createElement('div');
        menuListContainer.id = 'menu-items-container';
        const updateMenuSection = document.getElementById('update-menu-section');
        if (updateMenuSection) {
            updateMenuSection.insertBefore(menuListContainer, updateForm);
        } else {
            console.error('Update menu section not found.');
            return;
        }
    }

    let tableHTML = `
        <h3>Select a Menu Item to Update</h3>
        <table id="menu-items-table" class="menu-items-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Available</th>
                    <th>SELECT</th>
                    <th>DELETE</th>
                </tr>
            </thead>
            <tbody>
    `;

    if (menuItems && menuItems.length > 0) {
        menuItems.forEach(item => {
            console.log(`Item ${item.id} (${item.name}) availability:`, {
                available: item.available
            });
            
            tableHTML += `
                <tr>
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>£${item.price ? item.price.toFixed(2) : '0.00'}</td>
                    <td>${item.category || ''}</td>
                    <td>${item.available === true ? 'Yes' : 'No'}</td>
                    <td>
                        <button onclick="selectMenuItemForUpdate(${item.id})" style="padding: 8px 12px; border: none; border-radius: 6px; font-family: 'Bungee', cursive; font-size: 14px; cursor: pointer; transition: all 0.3s ease; margin: 0 5px; background-color: dodgerblue; color: white;">Select</button>
                    </td>
                    <td>
                        <button onclick="deleteMenuItem(${item.id})" style="padding: 8px 12px; border: none; border-radius: 6px; font-family: 'Bungee', cursive; font-size: 14px; cursor: pointer; transition: all 0.3s ease; margin: 0 5px; background-color: darkred; color: white;">Delete</button>
                    </td>
                </tr>
            `;
        });
    } else {
        tableHTML += '<tr><td colspan="7">No menu items found</td></tr>';
    }

    tableHTML += `
            </tbody>
        </table>
        <div class="back-to-top-container">
            <button onclick="scrollToTop()" class="back-to-top-btn">
                <i class="fas fa-arrow-up"></i> Back to Top
            </button>
        </div>
    `;

    menuListContainer.innerHTML = tableHTML;
}

function scrollToTop() {
    const menuSection = document.getElementById('menu-section');
    if (menuSection) {
        menuSection.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

async function selectMenuItemForUpdate(itemId) {
    try {
        const response = await fetchWithAuth(`http://localhost:8080/api/menu/${itemId}`, {
            credentials: 'include'
        });
        console.log("Response status:", response.status);

        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`);
        }

        const menuItem = await response.json();
        console.log("Received menu item details:", menuItem);

        document.getElementById('item-id').value = menuItem.id;
        document.getElementById('name').value = menuItem.name || '';
        document.getElementById('price').value = menuItem.price || 0;
        document.getElementById('description').value = menuItem.description || '';
        document.getElementById('is-available').checked = menuItem.available || false;
        document.getElementById('calories').value = menuItem.calories || 0;

        document.getElementById('is-vegetarian').checked = menuItem.vegetarian || false;
        document.getElementById('is-gluten-free').checked = menuItem.glutenFree || false;
        document.getElementById('category').value = (menuItem.category || 'starter').toLowerCase();

        document.getElementById('update-menu-form').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error("Error fetching menu item details:", error);
        alert(`Failed to load details for menu item #${itemId}. Error: ${error.message}`);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // Initialize cache for deleted menu items
    initMenuItemsCache();
    
    const updateForm = document.getElementById('update-menu-form');
    if (updateForm) {
        updateForm.addEventListener('submit', function(event) {
            event.preventDefault();
            updateMenuItem();
        });
    }

    document.getElementById('refresh-orders-btn')?.addEventListener('click', function() {
        showRefreshIndicator('orders');
        fetchOrders();
    });
    
    document.getElementById('refresh-tables-btn')?.addEventListener('click', function() {
        showRefreshIndicator('tables');
        fetchTables();
    });
    
    document.getElementById('refresh-notifications-btn')?.addEventListener('click', function() {
        showRefreshIndicator('notifications');
        fetchNotifications();
    });
    
    fetchOrders();
    fetchNotifications();
    
    showMenu();
    
    startPolling();

    const newImageInput = document.getElementById('new-image');
    if (newImageInput) {
        newImageInput.addEventListener('change', function(e) {
            var fileName = e.target.files[0] ? e.target.files[0].name : 'No file chosen';
            this.setAttribute('placeholder', fileName);

            const removeFileBtn = document.querySelector('.remove-file-btn');
            if (removeFileBtn) {
                removeFileBtn.style.display = e.target.files.length > 0 ? 'block' : 'none';
            }
        });
    }
});

function removeFile() {
    const fileInput = document.getElementById('new-image');
    fileInput.value = '';
    fileInput.setAttribute('placeholder', 'No file chosen');
    document.querySelector('.remove-file-btn').style.display = 'none';
}

async function fetchTables() {
    const refreshButton = document.getElementById('refresh-tables-btn');
    
    if (refreshButton) {
        refreshButton.classList.add('loading');
        refreshButton.disabled = true;
    }
    
    try {
        const ordersResponse = await fetch('http://localhost:8080/api/orders', {
            credentials: 'include'
        });
        
        if (!ordersResponse.ok) {
            throw new Error(`Failed to fetch orders: ${ordersResponse.status}`);
        }

        const orders = await ordersResponse.json();

        tables = Array.from({ length: 25 }, (_, i) => {
            const tableNumber = i + 1;
            
            const activeOrders = orders.filter(order => 
                order.tableNumber === tableNumber && 
                ['PENDING', 'CONFIRMED', 'KITCHEN_CONFIRMED', 'PREPARING', 'READY', 'DELIVERED'].includes(order.status)
            );
            
            const isOccupied = activeOrders.length > 0;
            
            return {
                id: tableNumber,
                status: isOccupied ? 'OCCUPIED' : 'AVAILABLE',
                order: activeOrders[0]
            };
        });

        await displayTables();
        updateRefreshTimestamp();
    } catch (error) {
        console.error("Error fetching tables:", error);
        showError("Failed to load tables. Please try again.");
    } finally {
        if (refreshButton) {
            refreshButton.classList.remove('loading');
            refreshButton.disabled = false;
        }
    }
}

function showError(message) {
    const containers = [
        document.getElementById('all-tables-container'),
        document.getElementById('occupied-tables-container'),
        document.getElementById('available-tables-container')
    ];
    
    containers.forEach(container => {
        if (container) {
            container.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Error</h3>
                    <p>${message}</p>
                    <button onclick="fetchTables()" class="retry-btn">
                        <i class="fas fa-sync"></i> Retry
                    </button>
                </div>
            `;
        }
    });
}

async function displayTables() {
    const allContainer = document.getElementById('all-tables-container');
    const occupiedContainer = document.getElementById('occupied-tables-container');
    const availableContainer = document.getElementById('available-tables-container');
    
    if (!allContainer || !occupiedContainer || !availableContainer) {
        console.error("Table containers not found!");
        return;
    }

    allContainer.innerHTML = '';
    occupiedContainer.innerHTML = '';
    availableContainer.innerHTML = '';

    const filteredTables = tables.filter(table => {
        if (currentTableTab === 'all') return true;
        if (currentTableTab === 'occupied') return table.status === 'OCCUPIED';
        if (currentTableTab === 'available') return table.status === 'AVAILABLE';
        return false;
    });

    const targetContainer = currentTableTab === 'all' ? allContainer :
                          currentTableTab === 'occupied' ? occupiedContainer :
                          availableContainer;

    if (filteredTables.length === 0) {
        targetContainer.innerHTML = `
            <div class="no-tables">
                <i class="fas fa-chair"></i>
                <h3>No ${currentTableTab === 'all' ? 'Tables' : 
                      currentTableTab === 'occupied' ? 'Occupied Tables' : 
                      'Available Tables'}</h3>
                <p>Try refreshing the page</p>
            </div>
        `;
        return;
    }

    const tableCardsPromises = filteredTables.map(createTableCard);
    const tableCards = await Promise.all(tableCardsPromises);
    
    const refreshInfo = document.createElement('div');
    refreshInfo.className = 'refresh-info';
    refreshInfo.innerHTML = `Last refresh: <span class="last-refresh-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}</span>`;
    
    tableCards.forEach(card => targetContainer.appendChild(card));
    targetContainer.appendChild(refreshInfo);
}

async function createTableCard(table) {
    const tableCard = document.createElement('div');
    tableCard.className = `table-card ${table.status.toLowerCase()}`;

    let customerHtml = '';
    let orderHtml = '';
    let actionButtons = '';

    if (table.status === 'OCCUPIED' && table.order) {
        try {

            let customerInfo = { username: 'Customer', id: table.order.customerId };
            
            try {
                const customerResponse = await fetch(`http://localhost:8080/api/users/${table.order.customerId}`, {
                    credentials: 'include'
                });
                
                if (customerResponse.ok) {
                    customerInfo = await customerResponse.json();
                    console.log('Customer info retrieved:', customerInfo);
                } else {
                    console.warn(`Customer with ID ${table.order.customerId} not found, using default info`);
                }
            } catch (userError) {
                console.warn(`Error fetching customer: ${userError.message}`);
            }

            customerHtml = `
                <div class="customer-info">
                    <h4>Customer Details</h4>
                    <p><i class="fas fa-user"></i> ${customerInfo.username || 'Customer'}</p>
                    <p><i class="fas fa-id-card"></i> ID: ${customerInfo.id}</p>
                    <p><i class="fas fa-envelope"></i> ${customerInfo.email || 'No email'}</p>
                </div>
            `;

            orderHtml = `
                <div class="order-info">
                    <h4>Order Details</h4>
                    <p><i class="fas fa-receipt"></i> Order #${table.order.id}</p>
                    <p><i class="fas fa-clock"></i> ${new Date(table.order.orderTime).toLocaleTimeString()}</p>
                    <p><i class="fas fa-tag"></i> Status: ${table.order.status}</p>
                    <p><i class="fas fa-${table.order.paid ? 'check-circle' : 'times-circle'}"></i> Payment: <span class="${table.order.paid ? 'paid-status' : 'unpaid-status'}">${table.order.paid ? 'Paid' : 'Not Paid'}</span></p>
                </div>
            `;

            actionButtons = `
                <div class="table-actions">
                    <button onclick="viewOrder(${table.order.id})" class="table-action-btn view-order-btn">
                        <i class="fas fa-eye"></i> View Order
                    </button>
                    ${!table.order.paid ? 
                    `<button onclick="markAsPaid(${table.order.id})" class="table-action-btn paid-btn">
                        <i class="fas fa-money-bill-wave"></i> Mark as Paid
                    </button>` : ''}
                    <button onclick="clearTable(${table.id})" class="table-action-btn clear-table-btn">
                        <i class="fas fa-broom"></i> Clear Table
                    </button>
                </div>
            `;
        } catch (error) {
            console.error('Error creating table card:', error);

            customerHtml = `
                <div class="customer-info">
                    <h4>Customer Details</h4>
                    <p><i class="fas fa-user"></i> Customer #${table.order.customerId}</p>
                </div>
            `;
            
            orderHtml = `
                <div class="order-info">
                    <h4>Order Details</h4>
                    <p><i class="fas fa-receipt"></i> Order #${table.order.id}</p>
                    <p><i class="fas fa-${table.order.paid ? 'check-circle' : 'times-circle'}"></i> Payment: <span class="${table.order.paid ? 'paid-status' : 'unpaid-status'}">${table.order.paid ? 'Paid' : 'Not Paid'}</span></p>
                </div>
            `;
            
            actionButtons = `
                <div class="table-actions">
                    ${!table.order.paid ? 
                    `<button onclick="markAsPaid(${table.order.id})" class="table-action-btn paid-btn">
                        <i class="fas fa-money-bill-wave"></i> Mark as Paid
                    </button>` : ''}
                    <button onclick="clearTable(${table.id})" class="table-action-btn clear-table-btn">
                        <i class="fas fa-broom"></i> Clear Table
                    </button>
                </div>
            `;
        }
    }

    tableCard.innerHTML = `
        <div class="table-header">
            <span class="table-number">Table ${table.id}</span>
            <span class="table-status ${table.status.toLowerCase()}">${table.status}</span>
        </div>
        <div class="table-info">
            ${customerHtml}
            ${orderHtml}
        </div>
        ${actionButtons}
    `;

    return tableCard;
}

async function clearTable(tableId) {
    if (!confirm('Are you sure you want to clear this table?')) {
        return;
    }

    try {
        const table = tables.find(t => t.id === tableId);
        if (table && table.order) {
            console.log(`Attempting to clear table ${tableId} with order #${table.order.id}`);
            
            // Use DONE status to indicate the order is completely finished
            const statusData = { status: "DONE" };
            console.log("Sending status update:", statusData);
            
            const response = await fetch(`http://localhost:8080/api/orders/${table.order.id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(statusData),
                credentials: 'include'
            });

            // Log full response details for debugging
            console.log(`Status code: ${response.status}`);
            
            if (!response.ok) {
                let errorText = "";
                try {
                    errorText = await response.text();
                } catch (e) {
                    errorText = "Could not read error response.";
                }
                console.error(`Failed to clear table: ${response.status} - ${errorText}`);
                throw new Error(`Failed to clear table: ${response.status}`);
            }

            // Show success message
            showSuccessMessage('Table cleared successfully!');
            // Fetch fresh table data from the server to update the UI
            await fetchTables();
        } else {
            console.error(`Table ${tableId} not found or has no active order`);
            alert('Cannot clear table: No active order found.');
        }
    } catch (error) {
        console.error('Error clearing table:', error);
        alert('Failed to clear table. Please try again.');
    }
}

function switchTableTab(tab) {
    currentTableTab = tab;
    
    document.querySelectorAll('.table-status-tabs button').forEach(button => {
        button.classList.toggle('active', button.getAttribute('data-tab') === tab);
    });
    
    document.getElementById('all-tables-container').classList.toggle('active', tab === 'all');
    document.getElementById('occupied-tables-container').classList.toggle('active', tab === 'occupied');
    document.getElementById('available-tables-container').classList.toggle('active', tab === 'available');
    
    displayTables();
}

document.addEventListener('DOMContentLoaded', function() {
    console.log("Initializing table management...");
    
    const tableTabButtons = document.querySelectorAll('.table-status-tabs button');
    tableTabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            switchTableTab(tabName);
        });
    });

    const refreshButton = document.getElementById('refresh-tables-btn');
    if (refreshButton) {
        refreshButton.addEventListener('click', fetchTables);
    }

    fetchTables();
});

window.viewOrder = async function(orderId) {

    showOrder();

};

function startPolling() {

    if (window.pollConfig.refreshTimer) {
        clearInterval(window.pollConfig.refreshTimer);
    }
    
    window.pollConfig.refreshTimer = setInterval(() => {
        if (!window.pollConfig.enabled) return;
        
        const activeSection = document.querySelector('.section.active');
        if (activeSection) {
            if (activeSection.id === 'order-section') {
                showRefreshIndicator('orders');
                fetchOrders();
            } else if (activeSection.id === 'table-section') {
                showRefreshIndicator('tables');
                fetchTables();
            } else if (activeSection.id === 'notification-section') {
                showRefreshIndicator('notifications');
                fetchNotifications();
            }
        }
        
        fetchNotificationsCount();
        
        window.pollConfig.lastRefresh = new Date();
        updateRefreshTimestamp();
    }, window.pollConfig.interval);
    
    showSuccessMessage('Auto-refresh enabled: Data updates every 15 seconds');
}

function showRefreshIndicator(section) {
    const btnId = section === 'orders' ? 'refresh-orders-btn' : 
                  section === 'tables' ? 'refresh-tables-btn' : 
                  'refresh-notifications-btn';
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

function showSuccessMessage(message) {
    const notification = document.createElement('div');
    notification.className = 'success-notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => notification.remove(), 500);
    }, 2500);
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
        const response = await fetch('/api/notifications/waiter');
        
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
        
        if (notification.type === 'ORDER_KITCHEN_CONFIRMED') {
            iconClass = 'check-circle';
        } else if (notification.type === 'ORDER_PREPARING') {
            iconClass = 'fire';
        } else if (notification.type === 'ORDER_READY') {
            iconClass = 'utensils';
            additionalClass = 'urgent-notification';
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
        
        const response = await fetch(`/api/notifications/waiter/${notificationId}/read`, {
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
            
            // Remove urgent class if present
            notificationElem.classList.remove('urgent-notification');
            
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
        const response = await fetch('/api/notifications/waiter/unread');
        
        if (!response.ok) {
            throw new Error(`Failed to fetch notification count: ${response.status}`);
        }
        
        const countResponse = await response.json();
        const count = countResponse;
        
        // Only show alerts for new notifications that haven't been seen before
        if (count > window.notificationsCount) {
            const newNotifications = count - window.notificationsCount;
            
            // Get the actual notifications to check if they're already read
            const notificationsResponse = await fetch('/api/notifications/waiter');
            if (notificationsResponse.ok) {
                const notifications = await notificationsResponse.json();
                
                // Only show urgent alerts for unread "ready" notifications
                const urgentNotifications = notifications.filter(n => !n.read && n.type === 'ORDER_READY');
                
                if (urgentNotifications.length > 0) {
                    showUrgentNotificationAlert(urgentNotifications);
                } else {
                    // Only count unread notifications that are new
                    const unreadNewNotifications = notifications.filter(n => !n.read).slice(0, newNotifications);
                    
                    if (unreadNewNotifications.length > 0) {
                        showNewNotificationAlert(unreadNewNotifications.length);
                    }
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

function showUrgentNotificationAlert(urgentNotifications) {
    // Filter out notifications that have already been displayed
    const newUrgentNotifications = urgentNotifications.filter(n => !n.displayed);
    
    if (newUrgentNotifications.length === 0) {
        return; // All urgent notifications have been displayed
    }
    
    // Mark notifications as displayed to prevent duplicate alerts
    newUrgentNotifications.forEach(n => n.displayed = true);
    
    const message = `⚠️ URGENT: ${newUrgentNotifications.length} order${newUrgentNotifications.length > 1 ? 's' : ''} ready for pickup!`;
    
    const notification = document.createElement('div');
    notification.className = 'urgent-notification-alert';
    notification.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <div class="urgent-notification-content">
            <h3>Food Ready For Pickup!</h3>
            <p>${message}</p>
            <button class="view-notification-btn" onclick="showNotification(); dismissUrgentAlert(this)">View Details</button>
        </div>
    `;
    document.body.appendChild(notification);
    
    const audio = new Audio('/audio/urgent-notification.mp3');
    
    const playSound = () => {
        const playPromise = audio.play();
        if (playPromise) {
            playPromise.catch(error => {
                console.warn('Could not play urgent notification sound:', error);
            });
        }
    };
    
    playSound();
    setTimeout(playSound, 1500);
    setTimeout(playSound, 3000);
    
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => notification.remove(), 1000);
    }, 10000);
}

// Function to dismiss urgent alert and mark notifications as read
function dismissUrgentAlert(button) {
    const alertElement = button.closest('.urgent-notification-alert');
    if (alertElement) {
        alertElement.classList.add('fade-out');
        setTimeout(() => alertElement.remove(), 1000);
    }
    
    // Mark all unread ORDER_READY notifications as read
    fetch('/api/notifications/waiter')
        .then(response => response.json())
        .then(notifications => {
            const readyNotifications = notifications.filter(n => !n.read && n.type === 'ORDER_READY');
            readyNotifications.forEach(notification => {
                if (notification.id) {
                    markNotificationAsRead(notification.id);
                }
            });
        })
        .catch(error => console.error('Error fetching notifications:', error));
}

function showNewNotificationAlert(count) {
    showSuccessMessage(`${count} new ${count === 1 ? 'notification' : 'notifications'} received!`);
    
    // Play notification sound only for new unread notifications
    if (count > 0) {
        const audio = new Audio('/audio/notification.mp3');
        const playPromise = audio.play();
        
        if (playPromise) {
            playPromise.catch(error => {
                console.warn('Could not play notification sound:', error);
            });
        }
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

async function markAsPaid(orderId) {
    try {
        const response = await fetch(`/api/orders/${orderId}/paid`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ paid: true }),
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error(`Failed to update payment status: ${response.status}`);
        }

        showSuccessMessage('Order marked as paid successfully!');
        fetchTables(); // Refresh tables to update UI
    } catch (error) {
        console.error('Error marking order as paid:', error);
        alert('Failed to mark order as paid. Please try again.');
    }
}

// Order action functions
async function confirmOrder(orderId) {
    try {
        const response = await fetch(`http://localhost:8080/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'CONFIRMED' })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const orderIndex = orders.findIndex(order => order.id === orderId);
        if (orderIndex !== -1) {
            orders[orderIndex].status = 'CONFIRMED';
        }
        
        sendNotificationToKitchen(orderId);
        displayOrders();
        
        showSuccessMessage('Order confirmed successfully!');
    } catch (error) {
        console.error('Error confirming order:', error);
        alert('Failed to confirm order. Please try again.');
    }
}

async function sendNotificationToKitchen(orderId) {
    try {
        const orderDetails = orders.find(order => order.id === orderId);
        if (!orderDetails) {
            console.error('Could not find order details for notification');
            return;
        }
        
        const message = `New order #${orderId} confirmed for Table ${orderDetails.tableNumber}`;
        
        await fetch('/api/notifications/kitchen', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: 'Order Confirmed',
                message: message,
                type: 'ORDER_CONFIRMED',
                orderId: orderId,
                timestamp: new Date().toISOString(),
                read: false
            })
        });
        
        console.log('Notification sent to kitchen staff');
    } catch (error) {
        console.error('Error sending notification to kitchen:', error);
    }
}

async function cancelOrder(orderId) {
    if (!confirm('Are you sure you want to cancel this order?')) {
        return;
    }

    try {
        const response = await fetch(`http://localhost:8080/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'CANCELLED' })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const orderIndex = orders.findIndex(order => order.id === orderId);
        if (orderIndex !== -1) {
            orders[orderIndex].status = 'CANCELLED';
        }

        displayOrders();
        
        alert('Order cancelled successfully!');
    } catch (error) {
        console.error('Error cancelling order:', error);
        alert('Failed to cancel order. Please try again.');
    }
}

async function deliverOrder(orderId) {
    try {
        const response = await fetch(`http://localhost:8080/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'DELIVERED' })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const orderIndex = orders.findIndex(order => order.id === orderId);
        if (orderIndex !== -1) {
            orders[orderIndex].status = 'DELIVERED';
        }
        
        sendOrderDeliveredNotification(orderId);
        
        showSuccessMessage('Order marked as delivered successfully!');
        displayOrders();
    } catch (error) {
        console.error('Error delivering order:', error);
        alert('Failed to mark order as delivered. Please try again.');
    }
}

async function sendOrderDeliveredNotification(orderId) {
    try {
        const orderDetails = orders.find(order => order.id === orderId);
        if (!orderDetails) {
            console.error('Could not find order details for notification');
            return;
        }
        
        const message = `Order #${orderId} for Table ${orderDetails.tableNumber} has been delivered to the customer`;
        
        await fetch('/api/notifications/kitchen', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: 'Order Delivered',
                message: message,
                type: 'ORDER_DELIVERED',
                orderId: orderId,
                timestamp: new Date().toISOString(),
                read: false
            })
        });
        
        console.log('Delivery notification sent to kitchen staff');
    } catch (error) {
        console.error('Error sending delivery notification to kitchen:', error);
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

document.addEventListener('DOMContentLoaded', async function() {
    // Add event listener for logout button
    document.getElementById('logout-btn').addEventListener('click', logout);

    const hasAccess = await verifyUserAccess(['ROLE_WAITER', 'ROLE_MANAGER']);
    if (!hasAccess) {
        return; 
    }
    
    // Initialize the application
    initMenuItemsCache();
    fetchAllMenuItems().then(() => {
        createMenuItemsTable(allMenuItems);
    });
    
    document.getElementById('update-menu-form').addEventListener('submit', function(event) {
        event.preventDefault();
        updateMenuItem();
    });
    
    // Set up the refresh button for orders
    document.getElementById('refresh-orders-btn').addEventListener('click', function() {
        showRefreshIndicator('orders');
        displayOrders();
    });
    
    // Set up the refresh button for tables
    document.getElementById('refresh-tables-btn').addEventListener('click', function() {
        showRefreshIndicator('tables');
        displayTables();
    });
    
    // Set up the refresh button for notifications
    document.getElementById('refresh-notifications-btn').addEventListener('click', function() {
        showRefreshIndicator('notifications');
        fetchNotifications().then(notifications => {
            displayNotifications(notifications);
        });
    });
    
    // Start polling for notifications
    startPolling();
    
    // Initially load the orders
    switchOrderTab('pending');
    
    // Initially load the tables
    displayTables();
    
    // Add click event to table tabs
    document.querySelectorAll('.table-status-tabs .status-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabName = this.getAttribute('data-tab');
            switchTableTab(tabName);
        });
    });
    
    // Initially load notifications
    fetchNotifications().then(notifications => {
        displayNotifications(notifications);
    });
});
