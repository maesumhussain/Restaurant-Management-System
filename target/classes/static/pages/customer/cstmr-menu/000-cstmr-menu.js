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
        // showCart();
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
        // showCart();
    }
});

document.querySelector(".cart").addEventListener("click", () => {
    if (cartSidebarOpen) {
        closeCart();
    } else {
        // showCart();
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
    localStorage.setItem("cart", JSON.stringify(cart));
    window.location.href = "cstmr-chkout/cstmr-chkout.html";
});

async function fetchMenuItems() {
    try {
        const response = await fetch('http://localhost:8080/api/menu/items', {
            credentials: 'include'
        });
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching menu items:', error);
        return [];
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

    menuItems.forEach(item => {
        const categoryId = categories[item.category.toLowerCase()];
        if (!categoryId) {
            return;
        }

        const menuItemsContainer = document.querySelector(`#${categoryId} .menu-items-container`);
        if (!menuItemsContainer) {
            return;
        }

        const menuItemHTML = `
            <div class="menu-item" data-item-id="${item.id}">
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
                </div>
                <div class="add-to-cart">+</div>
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
            showPopup('Please sign in to add items to your cart', 'error', true);
            button.classList.add('clicked');
            setTimeout(() => {
                button.classList.remove('clicked');
            }, 250);
        });
    });
}

function showPopup(message, type, showButton) {
    const popup = document.getElementById('popup');
    const popupMessage = document.getElementById('popup-message');
    const popupBtn = document.querySelector('.popup-btn');

    popupMessage.textContent = message;
    popup.style.display = 'flex';

    if (!showButton) {
        popupBtn.style.display = 'none';
    } else {
        popupBtn.style.display = 'inline-block';
    }
}

function closePopup() {
    document.getElementById('popup').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', async () => {
    const menuItems = await fetchMenuItems();
    renderMenuItems(menuItems);

    document.querySelectorAll('.sidebar a').forEach(link => {
        link.addEventListener('click', async (event) => {
            event.preventDefault();
            const category = link.getAttribute('data-category');
            try {
                const response = await fetch(`${category}`, {
                    credentials: 'include'
                });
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


function showPopup(message, type) {
    const popup = document.getElementById('popup');
    const formattedMessage = message.replace(/\n/g, '<br>');

    document.getElementById('popup-message').innerHTML = formattedMessage;
    popup.className = `popup ${type}`;
    popup.style.display = 'flex';
    setTimeout(() => {
        popup.style.opacity = '1';
    }, 200);
}

function closePopup() {
    const popup = document.getElementById("popup");
    popup.style.opacity = '0';
    setTimeout(() => {
        popup.style.display = 'none';
    }, 500);
}

window.addEventListener("click", function (event) {
    const popup = document.getElementById("popup");
    if (event.target === popup) {
        closePopup();
    }
});

document.querySelector(".cart").addEventListener("click", function () {
    showPopup('STEPS TO ORDER OUR FOOD \n 1) SIGN IN\n 2) GO TO MENU\n3) ADD ITEMS TO CART\n4)CHECKOUT', 'success');
});

document.querySelector(".close-btn").addEventListener("click", function () {
    closePopup();
});