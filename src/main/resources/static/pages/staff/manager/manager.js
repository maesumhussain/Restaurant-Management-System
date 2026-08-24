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
`;
document.head.appendChild(tableStyle);

function showMenu() {
    hideAllSections();
    document.getElementById('menu-section').classList.add('active');
    setActiveMenu('menu');
}

function showOrder() {
    hideAllSections();
    document.getElementById('order-section').classList.add('active');
    setActiveMenu('order');
}

function showTable() {
    hideAllSections();
    document.getElementById('table-section').classList.add('active');
    setActiveMenu('table');
}

function showNotification() {
    hideAllSections();
    document.getElementById('notification-section').classList.add('active');
    setActiveMenu('notification');
}

function showUpselling() {
    hideAllSections();
    document.getElementById('upselling-section').classList.add('active');
    setActiveMenu('upselling');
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
        document.getElementById(section).classList.remove('active');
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
    setupProfitMarginCalculation();
}

function setupProfitMarginCalculation() {
    const priceInput = document.getElementById('price');
    const costInput = document.getElementById('production-cost');

    if (priceInput && costInput) {
        priceInput.removeEventListener('input', calculateProfitMargin);
        costInput.removeEventListener('input', calculateProfitMargin);

        priceInput.addEventListener('input', calculateProfitMargin);
        costInput.addEventListener('input', calculateProfitMargin);

        priceInput.addEventListener('change', calculateProfitMargin);
        costInput.addEventListener('change', calculateProfitMargin);

        calculateProfitMargin();
    }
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
        const response = await fetchWithAuth('http://localhost:8080/api/menu/items', {
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`);
        }

        const menuItems = await response.json();
        createMenuItemsTable(menuItems);
    } catch (error) {
        const menuListContainer = document.getElementById('menu-items-container');
        if (menuListContainer) {
            menuListContainer.innerHTML = `
                <div class="error-message">
                    Failed to load menu items. Error: ${error.message}
                    <button onclick="fetchAllMenuItems()">Try Again</button>
                </div>
            `;
        }
    }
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
                    <th>Category</th>
                    <th>Price</th>
                    <th>Production Cost</th>
                    <th>Profit Margin</th>
                    <th>Status</th>
                    <th>SELECT</th>
                    <th>DELETE</th>
                </tr>
            </thead>
            <tbody>
    `;

    if (menuItems && menuItems.length > 0) {
        menuItems.forEach(item => {
            const isAvailable = item.isAvailable !== undefined ? item.isAvailable :
                item.available !== undefined ? item.available : false;
            const price = item.price || 0;
            const cost = item.production_cost || 0;
            let profitMargin = 0;
            let marginColor = 'black';
            let marginStatus = 'N/A';

            if (price > 0) {
                profitMargin = ((price - cost) / price) * 100; // As percentage
                marginColor = profitMargin >= 60 ? 'green' : 'red';
                marginStatus = profitMargin >= 60 ? 'Good' : 'Low';
            }

            const category = item.category ?
                item.category.charAt(0).toUpperCase() + item.category.slice(1) :
                'N/A';

            tableHTML += `
                <tr>
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${category}</td>
                    <td>£${price.toFixed(2)}</td>
                    <td>£${cost.toFixed(2)}</td>
                    <td style="color: ${marginColor}; font-weight: bold;">
                        ${price > 0 ? profitMargin.toFixed(2) + '%' : 'N/A'}
                        <span style="font-size: 0.8em; margin-left: 5px;">${marginStatus}</span>
                    </td>
                    <td>${isAvailable ? 'Available' : 'Unavailable'}</td>
                    <td>
                        <button onclick="selectMenuItemForUpdate(${item.id})" class="select-btn">
                            Select
                        </button>
                    </td>
                    <td>
                        <button onclick="deleteMenuItem(${item.id})" class="delete-btn">
                            Delete
                        </button>
                    </td>
                </tr>
            `;
        });
    } else {
        tableHTML += '<tr><td colspan="9">No menu items found</td></tr>';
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

        const isAvailable = menuItem.isAvailable !== undefined ? menuItem.isAvailable :
            menuItem.available !== undefined ? menuItem.available : false;

        document.getElementById('item-id').value = menuItem.id;
        document.getElementById('name').value = menuItem.name || '';
        document.getElementById('price').value = menuItem.price || 0;
        document.getElementById('production-cost').value = menuItem.production_cost || 0;
        document.getElementById('description').value = menuItem.description || '';
        document.getElementById('is-available').checked = isAvailable; // Updated line
        document.getElementById('calories').value = menuItem.calories || 0;

        document.getElementById('is-vegetarian').checked = menuItem.isVegetarian || false;
        document.getElementById('is-gluten-free').checked = menuItem.isGlutenFree || false;
        document.getElementById('category').value = (menuItem.category || 'starter').toLowerCase();

        document.getElementById('update-menu-form').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error("Error fetching menu item details:", error);
        alert(`Failed to updateload details for menu item #${itemId}. Error: ${error.message}`);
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
    const price = parseFloat(document.getElementById('price').value);
    const cost = parseFloat(document.getElementById('production-cost').value);

    if (!itemId) {
        alert('Please select a menu item to update');
        return;
    }

    const profitMargin = price > 0 ? ((price - cost) / price) * 100 : 0;

    if (profitMargin < 60) {
        const requiredPrice = (cost / (1 - 0.6)).toFixed(2);
        alert(`Cannot update: Profit margin is below 60% (currently ${profitMargin.toFixed(2)}%).\n\n` +
            `Please set price to at least £${requiredPrice} to maintain 60% margin.`);
        return;
    }

    try {
        const updatedItem = {
            id: parseInt(itemId),
            name: document.getElementById('name').value,
            price: price,
            production_cost: cost,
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

        console.log("Menu item updated successfully");

        showSuccessPopup("Menu item updated successfully!");

        const iframe = document.querySelector('#view-menu-section iframe');
        if (iframe) {
            iframe.src = iframe.src;
        }

        fetchAllMenuItems();
    } catch (error) {
        console.error("Error updating menu item:", error);
    }
}

function showSuccessPopup(message) {
    // Create popup elements
    const popup = document.createElement('div');
    popup.className = 'success-popup';

    const popupContent = document.createElement('div');
    popupContent.className = 'success-popup-content';

    const checkmark = document.createElement('div');
    checkmark.className = 'success-checkmark';
    checkmark.innerHTML = '✓';

    const messageElement = document.createElement('div');
    messageElement.className = 'success-message';
    messageElement.textContent = message;

    // Assemble popup
    popupContent.appendChild(checkmark);
    popupContent.appendChild(messageElement);
    popup.appendChild(popupContent);
    document.body.appendChild(popup);

    // Add styles
    const style = document.createElement('style');
    style.textContent = `
        .success-popup {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        }
        
        .success-popup-content {
            background-color: white;
            padding: 25px 40px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            text-align: center;
            animation: fadeIn 0.3s ease-out;
        }
        
        .success-checkmark {
            color: #4CAF50;
            font-size: 48px;
            margin-bottom: 15px;
        }
        
        .success-message {
            font-size: 18px;
            color: #333;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(style);

    // Auto-dismiss after 2 seconds
    setTimeout(() => {
        popup.style.animation = 'fadeOut 0.3s ease-in forwards';
        setTimeout(() => {
            document.body.removeChild(popup);
        }, 300);
    }, 2000);
}

function showAddSection() {
    document.getElementById('menu-items-container').style.display = 'none';
    document.getElementById('modify-menu-section').style.display = 'none';
    document.getElementById('add-menu-section').style.display = 'block';
    document.getElementById('view-menu-section').style.display = 'none';
    setActiveChoiceButton('add-choice');
    setupAddFormProfitMargin();
}

function setupAddFormProfitMargin() {
    const priceInput = document.getElementById('new-price');
    const costInput = document.getElementById('new-production-cost');

    if (priceInput && costInput) {
        priceInput.removeEventListener('input', calculateAddFormMargin);
        costInput.removeEventListener('input', calculateAddFormMargin);
        priceInput.removeEventListener('change', calculateAddFormMargin);
        costInput.removeEventListener('change', calculateAddFormMargin);

        priceInput.addEventListener('input', calculateAddFormMargin);
        costInput.addEventListener('input', calculateAddFormMargin);
        priceInput.addEventListener('change', calculateAddFormMargin);
        costInput.addEventListener('change', calculateAddFormMargin);

        calculateAddFormMargin();
    }
}

function calculateAddFormMargin() {
    const price = parseFloat(document.getElementById('new-price')?.value) || 0;
    const cost = parseFloat(document.getElementById('new-production-cost')?.value) || 0;
    const marginDisplay = document.getElementById('new-profit-margin-display');
    const messageElement = document.getElementById('new-margin-message');

    if (!marginDisplay || !messageElement) return;

    if (price > 0) {
        const margin = ((price - cost) / price) * 100;
        marginDisplay.textContent = `${margin.toFixed(2)}%`;

        if (margin >= 60) {
            marginDisplay.style.color = '#4CAF50';
            messageElement.textContent = '✓ Good margin (≥60%)';
            messageElement.style.color = '#4CAF50';
        } else {
            marginDisplay.style.color = '#f44336';
            messageElement.textContent = '⚠ Low margin (<60%)';
            messageElement.style.color = '#f44336';
        }
    } else {
        marginDisplay.textContent = '0%';
        marginDisplay.style.color = 'black';
        messageElement.textContent = '';
    }
}

async function addMenuItem() {
    try {
        const formData = new FormData();
        const imageInput = document.getElementById('new-image');

        const menuItemJson = JSON.stringify({
            name: document.getElementById('new-name').value,
            price: parseFloat(document.getElementById('new-price').value),
            production_cost: parseFloat(document.getElementById('new-production-cost').value),
            description: document.getElementById('new-description').value,
            isAvailable: document.getElementById('new-is-available').checked,
            calories: parseInt(document.getElementById('new-calories').value),
            isVegetarian: document.getElementById('new-is-vegetarian').checked,
            isGlutenFree: document.getElementById('new-is-gluten-free').checked,
            category: document.getElementById('new-category').value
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

        const response = await fetch('http://localhost:8080/api/menu', {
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
    // Create a custom confirmation popup
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    overlay.style.display = 'flex';
    overlay.style.justifyContent = 'center';
    overlay.style.alignItems = 'center';
    overlay.style.zIndex = '1000';

    const popup = document.createElement('div');
    popup.style.backgroundColor = 'white';
    popup.style.padding = '20px';
    popup.style.borderRadius = '5px';
    popup.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.2)';
    popup.style.maxWidth = '400px';
    popup.style.textAlign = 'center';

    const message = document.createElement('p');
    message.textContent = 'Are you sure you want to delete this menu item?';
    message.style.marginBottom = '20px';

    const buttonContainer = document.createElement('div');
    buttonContainer.style.display = 'flex';
    buttonContainer.style.justifyContent = 'center';
    buttonContainer.style.gap = '10px';

    const confirmButton = document.createElement('button');
    confirmButton.textContent = 'Yes, Delete';
    confirmButton.style.padding = '8px 16px';
    confirmButton.style.backgroundColor = '#dc3545';
    confirmButton.style.color = 'white';
    confirmButton.style.border = 'none';
    confirmButton.style.borderRadius = '4px';
    confirmButton.style.cursor = 'pointer';

    const cancelButton = document.createElement('button');
    cancelButton.textContent = 'Cancel';
    cancelButton.style.padding = '8px 16px';
    cancelButton.style.backgroundColor = '#6c757d';
    cancelButton.style.color = 'white';
    cancelButton.style.border = 'none';
    cancelButton.style.borderRadius = '4px';
    cancelButton.style.cursor = 'pointer';

    buttonContainer.appendChild(cancelButton);
    buttonContainer.appendChild(confirmButton);

    popup.appendChild(message);
    popup.appendChild(buttonContainer);
    overlay.appendChild(popup);
    document.body.appendChild(overlay);

    return new Promise((resolve) => {
        confirmButton.addEventListener('click', async () => {
            document.body.removeChild(overlay);

            try {
                const response = await fetch(`http://localhost:8080/api/menu/${itemId}`, {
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
                resolve(true);
            } catch (error) {
                console.error("Error deleting menu item:", error);
                alert(`Failed to delete menu item. Error: ${error.message}`);
                resolve(false);
            }
        });

        cancelButton.addEventListener('click', () => {
            document.body.removeChild(overlay);
            resolve(false);
        });
    });
}

function setActiveChoiceButton(buttonId) {
    const choiceButtons = [
        'add-choice',
        'view-choice',
        'modify-choice'
    ];

    choiceButtons.forEach((btn) => {
        document.getElementById(btn).classList.remove('active');
    });

    document.getElementById(buttonId).classList.add('active');
}

let orders = [];
let menuItemsCache = {};
let currentOrderTab = 'pending';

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

async function createOrderCard(order) {
    const orderCard = document.createElement('div');
    orderCard.className = `order-card ${order.status.toLowerCase()}`;

    const orderTime = new Date(order.orderTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    const elapsedTime = Math.floor((new Date() - new Date(order.orderTime)) / 60000);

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

            const itemName = menuItem?.name || `Item #${item.menuItemId}`;
            const itemPrice = menuItem?.price || 0;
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
                <button onclick="confirmOrder(${order.id})" class="confirm-btn">
                    <i class="fas fa-check"></i> Confirm Order
                </button>
                <button onclick="cancelOrder(${order.id})" class="cancel-btn">
                    <i class="fas fa-times"></i> Cancel Order
                </button>
            </div>
        `;
    } else if (order.status === 'READY') {
        actionButtons = `
            <div class="order-actions">
                <button onclick="deliverOrder(${order.id})" class="deliver-btn">
                    <i class="fas fa-truck"></i> Mark as Delivered
                </button>
                <button onclick="cancelOrder(${order.id})" class="cancel-btn">
                    <i class="fas fa-times"></i> Cancel Order
                </button>
            </div>
        `;
    } else if (['CONFIRMED', 'KITCHEN_CONFIRMED', 'PREPARING'].includes(order.status)) {
        actionButtons = `
            <div class="order-actions">
                <div class="status-badge ${order.status.toLowerCase()}">
                    <i class="fas ${getStatusIcon(order.status)}"></i> ${formatStatus(order.status)}
                </div>
                <button onclick="cancelOrder(${order.id})" class="cancel-btn">
                    <i class="fas fa-times"></i> Cancel Order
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

function getStatusIcon(status) {
    switch(status) {
        case 'PENDING': return 'fa-clock';
        case 'CONFIRMED': return 'fa-check';
        case 'KITCHEN_CONFIRMED': return 'fa-utensils';
        case 'PREPARING': return 'fa-fire';
        case 'READY': return 'fa-check-circle';
        case 'DELIVERED': return 'fa-check-double';
        case 'CANCELLED': return 'fa-ban';
        default: return 'fa-question-circle';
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
        default: return status;
    }
}

async function fetchMenuItemDetails(menuItemId) {
    if (menuItemsCache[menuItemId]) {
        return menuItemsCache[menuItemId];
    }

    try {
        const response = await fetch(`http://localhost:8080/api/menu/${menuItemId}`);

        if (!response.ok) {
            if (response.status === 404) {
                return {
                    id: menuItemId,
                    name: `Item #${menuItemId}`,
                    price: 0
                };
            }
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const menuItem = await response.json();
        menuItemsCache[menuItemId] = menuItem;
        return menuItem;
    } catch (error) {
        console.error(`Error fetching menu item #${menuItemId}:`, error);
        return {
            id: menuItemId,
            name: `Item #${menuItemId}`,
            price: 0
        };
    }
}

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

document.addEventListener('DOMContentLoaded', function() {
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

let tables = [];
let currentTableTab = 'all';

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
                ['PENDING', 'CONFIRMED', 'READY', 'DELIVERED'].includes(order.status)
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
                </div>
            `;

            actionButtons = `
                <div class="table-actions">
                    <button onclick="viewOrder(${table.order.id})" class="table-action-btn view-order-btn">
                        <i class="fas fa-eye"></i> View Order
                    </button>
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
                </div>
            `;

            actionButtons = `
                <div class="table-actions">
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
            const response = await fetch(`http://localhost:8080/api/orders/${table.order.id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: 'DELIVERED' }),
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error(`Failed to clear table: ${response.status}`);
            }

            await fetchTables();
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
        notification.remove();
    }, 3000);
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
        notificationsContainer.innerHTML = `            <div class="no-notifications">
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

        notificationsHtml += `
            <div class="notification-item ${notification.read ? 'read' : 'unread'} ${additionalClass}">
                <div class="notification-header">
                    <div class="notification-icon">
                        <i class="fas fa-${iconClass}"></i>
                    </div>
                    <div class="notification-time">${notificationTime}</div>
                </div>
                <div class="notification-content">
                    <h3>${notification.title}</h3>
                    <p>${notification.message}</p>
                    ${notification.orderId ? `<button onclick="viewOrder(${notification.orderId})" class="view-order-btn"><i class="fas fa-eye"></i> View Order</button>` : ''}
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

async function fetchNotificationsCount() {
    try {
        const response = await fetch('/api/notifications/waiter/unread');

        if (!response.ok) {
            throw new Error(`Failed to fetch notification count: ${response.status}`);
        }

        const countResponse = await response.json();
        const count = countResponse;

        if (count > window.notificationsCount) {
            const newNotifications = count - window.notificationsCount;

            const notificationsResponse = await fetch('/api/notifications/waiter');
            if (notificationsResponse.ok) {
                const notifications = await notificationsResponse.json();

                const urgentNotifications = notifications.filter(n => !n.read && n.type === 'ORDER_READY');

                if (urgentNotifications.length > 0) {
                    showUrgentNotificationAlert(urgentNotifications);
                } else {
                    showNewNotificationAlert(newNotifications);
                }
            } else {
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
    const message = `⚠️ URGENT: ${urgentNotifications.length} order${urgentNotifications.length > 1 ? 's' : ''} ready for pickup!`;

    const notification = document.createElement('div');
    notification.className = 'urgent-notification-alert';
    notification.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <div class="urgent-notification-content">
            <h3>Food Ready For Pickup!</h3>
            <p>${message}</p>
            <button class="view-notification-btn" onclick="showNotification()">View Details</button>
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

function showNewNotificationAlert(count) {
    showSuccessMessage(`${count} new ${count === 1 ? 'notification' : 'notifications'} received!`);

    const audio = new Audio('/audio/notification.mp3');
    const playPromise = audio.play();

    if (playPromise) {
        playPromise.catch(error => {
            console.warn('Could not play notification sound:', error);
        });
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

document.getElementById('price').addEventListener('input', calculateProfitMargin);
document.getElementById('production-cost').addEventListener('input', calculateProfitMargin);
document.getElementById('new-price').addEventListener('input', calculateProfitMargin);
document.getElementById('new-production-cost').addEventListener('input', calculateProfitMargin);
document.getElementById('price').addEventListener('input', calculateProfitMargin);
document.getElementById('production-cost').addEventListener('input', calculateProfitMargin);

function calculateProfitMargin() {
    const price = parseFloat(document.getElementById('price')?.value) || 0;
    const cost = parseFloat(document.getElementById('production-cost')?.value) || 0;
    const profitMarginDisplay = document.getElementById('profit-margin-display');
    const marginMessageElement = document.getElementById('margin-message');

    if (!profitMarginDisplay || !marginMessageElement) return;

    if (price > 0) {
        const profitMargin = ((price - cost) / price) * 100;
        profitMarginDisplay.textContent = `${profitMargin.toFixed(2)}%`;

        if (profitMargin >= 60) {
            profitMarginDisplay.style.color = '#4CAF50';
            marginMessageElement.textContent = '✓ Good margin (≥60%)';
            marginMessageElement.style.color = '#4CAF50';
        } else {
            profitMarginDisplay.style.color = '#f44336';
            marginMessageElement.textContent = '⚠ Low margin (<60%)';
            marginMessageElement.style.color = '#f44336';
        }
    } else {
        profitMarginDisplay.textContent = 'N/A';
        marginMessageElement.textContent = '';
    }
}

document.getElementById('price').addEventListener('input', calculateProfitMargin);
document.getElementById('production-cost').addEventListener('input', calculateProfitMargin);

function calculateAddFormProfitMargin() {
    const price = parseFloat(document.getElementById('new-price')?.value) || 0;
    const cost = parseFloat(document.getElementById('new-production-cost')?.value) || 0;
    const marginDisplay = document.getElementById('new-profit-margin-display');
    const messageElement = document.getElementById('new-margin-message');

    if (!marginDisplay || !messageElement) return;

    if (price > 0) {
        const margin = ((price - cost) / price) * 100;
        marginDisplay.textContent = `${margin.toFixed(2)}%`;

        if (margin >= 60) {
            marginDisplay.style.color = '#4CAF50';
            messageElement.textContent = '✓ Good margin (≥60%)';
            messageElement.style.color = '#4CAF50';
        } else {
            marginDisplay.style.color = '#f44336';
            messageElement.textContent = '⚠ Low margin (<60%)';
            messageElement.style.color = '#f44336';
        }
    } else {
        marginDisplay.textContent = '0%';
        marginDisplay.style.color = 'black';
        messageElement.textContent = '';
    }
}

document.getElementById('new-price').addEventListener('input', calculateAddFormProfitMargin);
document.getElementById('new-production-cost').addEventListener('input', calculateAddFormProfitMargin);

function setupAddFormProfitMargin() {
    const priceInput = document.getElementById('new-price');
    const costInput = document.getElementById('new-production-cost');

    if (priceInput && costInput) {
        priceInput.removeEventListener('input', calculateAddFormMargin);
        costInput.removeEventListener('input', calculateAddFormMargin);
        priceInput.removeEventListener('change', calculateAddFormMargin);
        costInput.removeEventListener('change', calculateAddFormMargin);

        priceInput.addEventListener('input', calculateAddFormMargin);
        costInput.addEventListener('input', calculateAddFormMargin);
        priceInput.addEventListener('change', calculateAddFormMargin);
        costInput.addEventListener('change', calculateAddFormMargin);

        calculateAddFormMargin();
    }
}

function calculateAddFormMargin() {
    const price = parseFloat(document.getElementById('new-price')?.value) || 0;
    const cost = parseFloat(document.getElementById('new-production-cost')?.value) || 0;
    const marginDisplay = document.getElementById('new-profit-margin-display');
    const messageElement = document.getElementById('new-margin-message');

    if (!marginDisplay || !messageElement) return;

    if (price > 0) {
        const margin = ((price - cost) / price) * 100;
        marginDisplay.textContent = `${margin.toFixed(2)}%`;

        if (margin >= 60) {
            marginDisplay.style.color = '#4CAF50';
            messageElement.textContent = '✓ Good margin (≥60%)';
            messageElement.style.color = '#4CAF50';
        } else {
            marginDisplay.style.color = '#f44336';
            messageElement.textContent = '⚠ Low margin (<60%)';
            messageElement.style.color = '#f44336';
        }
    } else {
        marginDisplay.textContent = '0%';
        marginDisplay.style.color = 'black';
        messageElement.textContent = '';
    }
}

// Call this when showing the add section
function showAddSection() {
    document.getElementById('menu-items-container').style.display = 'none';
    document.getElementById('modify-menu-section').style.display = 'none';
    document.getElementById('add-menu-section').style.display = 'block';
    document.getElementById('view-menu-section').style.display = 'none';
    setActiveChoiceButton('add-choice');
    setupAddFormProfitMargin(); // Initialize the profit margin calculation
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

// Add event listener for logout when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Add event listener for logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
        console.log('Logout listener attached');
    } else {
        console.error('Logout button not found');
    }
    
    // Initialize the rest of the page
    initManagerPage();
});

// Main initialization function
async function initManagerPage() {
    // Verify user access
    const hasAccess = await verifyUserAccess(['ROLE_MANAGER']);
    if (!hasAccess) {
        return;
    }
    
    // Initialize the application
    fetchAllMenuItems();
    
    // Set up profit margin calculation for modify form
    setupProfitMarginCalculation();
    
    // Set up profit margin calculation for add form
    setupAddFormProfitMargin();
    
    // Set up update form submission
    document.getElementById('update-menu-form').addEventListener('submit', function(event) {
        event.preventDefault();
        updateMenuItem();
    });
    
    // Set up refresh orders button
    document.getElementById('refresh-orders-btn').addEventListener('click', function() {
        displayOrders();
    });
    
    // Set up refresh tables button
    document.getElementById('refresh-tables-btn').addEventListener('click', function() {
        displayTables();
    });
    
    // Set up refresh notifications button
    document.getElementById('refresh-notifications-btn').addEventListener('click', function() {
        fetchNotifications();
    });
    
    // Initialize notifications polling
    startPolling();
    
    // Initially load the orders
    displayOrders();
    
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
    fetchNotifications();
}