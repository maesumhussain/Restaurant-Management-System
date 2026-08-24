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

document.getElementById("checkout-btn").addEventListener("click", function(event) {
    event.preventDefault();

    console.log("Saving cart to localStorage:", cart);
    localStorage.setItem("cart", JSON.stringify(cart));
    window.location.href = "cstmr-chkout/cstmr-chkout.html";

    localStorage.setItem("cart", JSON.stringify(cart));
    window.location.href = "cstmr-chkout/cstmr-chkout.html";
});

async function fetchMenuItems() {
    try {
        const response = await fetch('http://localhost:8080/api/menu/items');
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        
        // Log the raw menu data to see what properties are actually returned
        console.log("API response data:", data);
        
        // Check a sample item to see its properties
        if (data.length > 0) {
            console.log("Sample item properties:");
            for (const prop in data[0]) {
                console.log(`${prop}: ${data[0][prop]}`);
            }
            console.log("isVegetarian exists:", "isVegetarian" in data[0]);
            console.log("vegetarian exists:", "vegetarian" in data[0]);
            console.log("isGlutenFree exists:", "isGlutenFree" in data[0]);
            console.log("glutenFree exists:", "glutenFree" in data[0]);
        }
        
        return data;
    } catch (error) {
        throw new Error('Failed to fetch menu items');
    }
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

    console.log("Rendering menu items:", menuItems);

    menuItems.forEach(item => {
        const categoryId = categories[item.category.toLowerCase()];
        if (!categoryId) {
            console.log(`Skipping item ${item.name} due to unknown category: ${item.category}`);
            return;
        }

        const menuItemsContainer = document.querySelector(`#${categoryId} .menu-items-container`);
        if (!menuItemsContainer) {
            console.log(`Container not found for category: ${item.category}`);
            return;
        }
        
        // Debug logging for each item's vegetarian and gluten-free status
        console.log(`Item: ${item.name}`);
        console.log(`- isVegetarian: ${item.isVegetarian}, direct access: ${Boolean(item.isVegetarian)}`);
        console.log(`- isGlutenFree: ${item.isGlutenFree}, direct access: ${Boolean(item.isGlutenFree)}`);
        console.log(`- vegetarian: ${item.vegetarian}, direct access: ${Boolean(item.vegetarian)}`);
        console.log(`- glutenFree: ${item.glutenFree}, direct access: ${Boolean(item.glutenFree)}`);
        
        // Try multiple possible property names
        const isVegetarian = item.isVegetarian || item.vegetarian || false;
        const isGlutenFree = item.isGlutenFree || item.glutenFree || false;
        
        console.log(`- Using vegetarian: ${isVegetarian}, gluten-free: ${isGlutenFree}`);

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
                            ${isVegetarian ? '<p class="icon veg">V</p>' : ''}
                            ${isGlutenFree ? '<p class="icon gluten-free">G</p>' : ''}
                        </div>
                    </div>
                </div>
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
            let dishName = item.querySelector(".dish-name").textContent;
            let price = item.querySelector(".price").textContent;

            let menuItemId = item.dataset.itemId;
            let existingItem = cart.find(cartItem => cartItem.name === dishName && cartItem.price === price);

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

        console.log("Applying filters:", { 
            section: section.id,
            vegetarianFilter, 
            glutenFreeFilter, 
            textFilter: filterText,
            totalItems: items.length
        });

        items.forEach(item => {
            let dishName = item.querySelector('.dish-name').textContent.toLowerCase();
            
            // Multiple ways to detect vegetarian and gluten-free status
            // 1. Check for icons in DOM
            let hasVegIcon = item.querySelector('.icon.veg') !== null;
            let hasGFIcon = item.querySelector('.icon.gluten-free') !== null;
            
            // 2. Check for data attributes we just added
            let dataVegetarian = item.getAttribute('data-vegetarian') === 'true';
            let dataGlutenFree = item.getAttribute('data-gluten-free') === 'true';
            
            // Use either method (prefer data attributes since they're more reliable)
            let isVegetarian = dataVegetarian || hasVegIcon;
            let isGlutenFree = dataGlutenFree || hasGFIcon;

            console.log(`Item: ${dishName}`);
            console.log(`- DOM detection: veg=${hasVegIcon}, gf=${hasGFIcon}`);
            console.log(`- Data attributes: veg=${dataVegetarian}, gf=${dataGlutenFree}`);
            console.log(`- Final decision: veg=${isVegetarian}, gf=${isGlutenFree}`);

            let matchesSearch = dishName.includes(filterText);
            let matchesVeg = vegetarianFilter ? isVegetarian : true;
            let matchesGlutenFree = glutenFreeFilter ? isGlutenFree : true;

            console.log(`- Matches filters: search=${matchesSearch}, veg=${matchesVeg}, gf=${matchesGlutenFree}`);
            console.log(`- Will display: ${matchesSearch && matchesVeg && matchesGlutenFree}`);

            if (matchesSearch && matchesVeg && matchesGlutenFree) {
                item.style.display = "flex";
                found = true;
            } else {
                item.style.display = "none";
            }
        });

        console.log(`Section ${section.id}: Items found = ${found}`);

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


function attachAddToCartListeners() {
    document.querySelectorAll(".add-to-cart").forEach(button => {
        button.addEventListener("click", function() {
            let item = this.parentElement;

            // Check if item is unavailable
            if (item.dataset.unavailable === "true") {
                return; // Don't proceed if item is unavailable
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