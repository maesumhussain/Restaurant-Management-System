// Check if user is already logged in
document.addEventListener('DOMContentLoaded', function() {
    const token = getCookie('authToken');
    const role = getCookie('userRole');
    
    if (token && role) {
        // User is already logged in, redirect to appropriate page
        switch (role) {
            case 'ROLE_KITCHEN_STAFF':
                window.location.href = "/pages/staff/kitchen/kitchen-frntpge.html";
                break;
            case 'ROLE_CUSTOMER':
                window.location.href = "/pages/customer/cstmr-menu/111-cstmr-menu.html";
                break;
            case 'ROLE_WAITER':
                window.location.href = "/pages/staff/waiter/waiter-frntpge.html";
                break;
            case 'ROLE_MANAGER':
                window.location.href = "/pages/staff/manager/manager.html";
                break;
            default:
                window.location.href = "/pages/landing/landing.html";
        }
    }
});

// Cookie helper functions
function setCookie(name, value, days = 1) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = `expires=${date.toUTCString()}`;
    document.cookie = `${name}=${value};${expires};path=/;SameSite=Strict`;
}

function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}

function deleteCookie(name) {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
}

function showPopup(message, type, autoClose = false) {
    const popup = document.getElementById('popup');
    document.getElementById('popup-message').textContent = message;
    popup.className = `popup ${type}`;
    popup.style.display = 'block';
    setTimeout(() => {
        popup.style.opacity = '1';
    }, 200);

    if (autoClose) {
        setTimeout(() => {
            popup.style.opacity = '0';
            setTimeout(() => {
                popup.style.display = 'none';
            }, 500);
        }, 1500);
    }
}

async function postRequest(user, pass) {
    const userData = {
        'username': user,
        'password': pass
    };

    try {
        const url = '/api/user/login';
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        if (!response.ok) {
            let errorMessage;
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || `Failed to login: ${response.status}`;
            } catch (e) {
                errorMessage = `Failed to login: ${response.status}`;
            }
            throw new Error(errorMessage);
        }

        const responseData = await response.json();
        const token = responseData.token;
        const role = responseData.role;
        
        // Set cookies instead of localStorage
        setCookie('authToken', token);
        setCookie('userRole', role);

        console.log("Login was successful! Role:", role);
        console.log("Token saved in cookie");

        showPopup('Login was successful.', 'success', true);

        setTimeout(() => {
            redirectBasedOnRole(role);
        }, 1000);

    } catch (error) {
        console.error('An error has occurred: ' + error);
        showPopup("Failed to login: " + error.message, 'error', true);
        throw error;
    }
}

function redirectBasedOnRole(role) {
    const token = getCookie('authToken');
    if (!token) {
        console.error("No auth token found");
        showPopup("Authentication error", 'error', true);
        return;
    }
    
    switch (role) {
        case 'ROLE_KITCHEN_STAFF':
            window.location.href = "/pages/staff/kitchen/kitchen-frntpge.html";
            break;
        case 'ROLE_CUSTOMER':
            window.location.href = "/pages/customer/cstmr-menu/111-cstmr-menu.html";
            break;
        case 'ROLE_WAITER':
            window.location.href = "/pages/staff/waiter/waiter-frntpge.html";
            break;
        case 'ROLE_MANAGER':
            window.location.href = "/pages/staff/manager/manager.html";
            break;
        default:
            console.error("Unknown role:", role);
            showPopup("Error: Unknown user role", 'error', true);
            window.location.href = "/pages/landing/landing.html";
    }
}

function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    document.getElementById('password').value = '';

    if (username === '' || password === '') {
        showPopup('Please enter both credentials.', 'amber', true);
        return;
    }

    postRequest(username, password);
}

document.querySelector('.signin').addEventListener('click', function() {
    login();
});