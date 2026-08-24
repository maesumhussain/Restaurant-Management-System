// Debug logs in development only
const DEBUG = true; // Set to false in production
if (DEBUG) {
    console.log("fetch-utils.js loaded");
}

const DEFAULT_TIMEOUT = 30000; // 30 seconds
let isRefreshing = false;
let failedQueue = [];

// Cookie helper functions
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
}

function setCookie(name, value, days = 1) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = `expires=${date.toUTCString()}`;
    document.cookie = `${name}=${value};${expires};path=/;SameSite=Strict`;
}

function deleteCookie(name) {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
}

const processQueue = (error = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve();
        }
    });
    failedQueue = [];
};

async function refreshToken() {
    try {
        const refreshToken = getCookie('refreshToken');
        if (!refreshToken) throw new Error('No refresh token available');

        const response = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]')?.content
            },
            body: JSON.stringify({ refreshToken })
        });

        if (!response.ok) throw new Error('Token refresh failed');

        const data = await response.json();
        setCookie('authToken', data.token);
        setCookie('refreshToken', data.refreshToken);
        setCookie('userRole', data.role);
        return data.token;
    } catch (error) {
        console.error('Token refresh failed:', error);
        redirectToLogin();
        throw error;
    }
}

function fetchWithAuth(url, options = {}) {
    const token = getCookie('authToken');
    
    if (!token) {
        console.error("No authentication token found");
        redirectToLogin();
        return Promise.reject(new Error("Authentication required"));
    }
    
    // Create a new options object to avoid modifying the original
    const authOptions = {
        ...options,
        credentials: 'include', // Include cookies in the request
        headers: {
            ...options.headers,
            'Authorization': `Bearer ${token}`,
            'Content-Type': options.headers?.['Content-Type'] || 'application/json',
            'X-CSRF-Token': document.querySelector('meta[name="csrf-token"]')?.content
        }
    };
    
    // Add timeout handling
    const timeout = options.timeout || DEFAULT_TIMEOUT;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    return fetch(url, { ...authOptions, signal: controller.signal })
        .then(async response => {
            clearTimeout(timeoutId);
            
            // Handle 401/403 responses globally
            if (response.status === 401 || response.status === 403) {
                // Check if it's a blacklist response
                if (response.status === 401) {
                    const errorData = await response.json().catch(() => ({}));
                    if (errorData.error === 'TOKEN_BLACKLISTED') {
                        // Clear all auth data and redirect
                        deleteCookie('authToken');
                        deleteCookie('refreshToken');
                        deleteCookie('userRole');
                        redirectToLogin();
                        return Promise.reject(new Error('Token has been blacklisted'));
                    }
                }
                if (!isRefreshing) {
                    isRefreshing = true;
                    try {
                        const newToken = await refreshToken();
                        isRefreshing = false;
                        processQueue();
                        
                        // Retry the original request with new token
                        authOptions.headers['Authorization'] = `Bearer ${newToken}`;
                        return fetch(url, { ...authOptions, signal: controller.signal });
                    } catch (error) {
                        isRefreshing = false;
                        processQueue(error);
                        throw error;
                    }
                } else {
                    // Queue the request
                    return new Promise((resolve, reject) => {
                        failedQueue.push({ resolve, reject });
                    }).then(() => fetchWithAuth(url, options));
                }
            }
            
            // Handle other error status codes
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return response;
        })
        .catch(error => {
            clearTimeout(timeoutId);
            
            if (error.name === 'AbortError') {
                throw new Error('Request timed out');
            }
            
            if (!navigator.onLine) {
                throw new Error('No internet connection');
            }
            
            throw error;
        });
}

// Export the function
window.fetchWithAuth = fetchWithAuth;



// //MONKEY PATH -----
// const token = localStorage.getItem('authToken');
// if (token) {
//     const originalFetch = window.fetch;
//     window.fetch = function(url, options = {}) {
//         if (!options.headers) {
//             options.headers = {};
//         }
//         options.headers['Authorization'] = `Bearer ${token}`;
//         return originalFetch(url, options);
//     };
// }