// Cookie helper functions
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}

function deleteCookie(name) {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
}

async function verifyUserAccess(allowedRoles) {
    console.log("Starting verification with allowed roles:", allowedRoles);
    
    const token = getCookie('authToken');
    console.log("Token found in cookie:", token ? "Yes (exists)" : "No (missing)");
    
    if (!token || !isTokenValid(token)) {
        console.error("No valid authentication token found");
        redirectToLogin();
        return false;
    }

    // Add token to all subsequent requests
    const headers = new Headers();
    headers.append('Authorization', `Bearer ${token}`);
    
    try {
        // Verify token with backend using the correct endpoint
        const response = await fetch('/api/auth/check-token', {
            headers: headers
        });
        
        if (!response.ok) {
            console.error("Token verification failed");
            redirectToLogin();
            return false;
        }
        
        const userRole = getCookie('userRole');
        console.log("User role found in cookie:", userRole);
        
        if (!userRole) {
            console.error("No user role found");
            redirectToLogin();
            return false;
        }

        if (!allowedRoles.includes(userRole)) {
            console.error("User does not have permission to access this page");
            redirectToAccessDenied();
            return false;
        }

        return true;
    } catch (error) {
        console.error("Error verifying access:", error);
        redirectToLogin();
        return false;
    }
}

function isTokenValid(token) {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) return false;
        
        // Decode the payload
        const payload = JSON.parse(atob(parts[1]));
        
        // Check if token is expired
        if (payload.exp && payload.exp * 1000 < Date.now()) {
            console.error("Token has expired");
            return false;
        }
        
        return true;
    } catch (e) {
        console.error("Token validation error:", e);
        return false;
    }
}

function redirectToLogin() {
    deleteCookie('authToken');
    deleteCookie('userRole');
    window.location.href = "/pages/landing/login/login.html";
}

function redirectToAccessDenied() {
    window.location.href = "/denied/access-denied.html";
}

// Add a function to check blacklist status
async function isTokenBlacklisted(token) {
    try {
        const response = await fetch('/api/auth/check-token', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        // Only return true for actual blacklist responses (401/403)
        return response.status === 401 || response.status === 403;
    } catch (e) {
        console.error("Error checking token blacklist:", e);
        return false; // Don't assume blacklisted on error
    }
}
