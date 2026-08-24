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

async function postRequest(username,email,password){


    //NEEDS TO BE REMOVED!!
    // THIS IS FINE ----------
    const userData={
        'username':username,
        'email':email,
        'password':password,
    }

    console.log('Sending registration data:', userData);

    try{
    const url="/api/user/register";
    const response=await fetch(url,{
        method:'POST',
        headers:{
            'Content-Type':'application/json'
        },
        body:JSON.stringify(userData)
    });

    if(!response.ok){
        try{
        throw new Error(`Bad Response: ${response.status} - ${errorText}`);
        }catch(e){
            throw new Error(`Bad Response: ${response.status}`);
        }
    }

    const data=await response.json();


    return data;

    }catch(error){
        console.error("Error has occured: "+error);
        throw error;
    }

}

function isValidEmail(email) {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    return emailPattern.test(email);
}

function isValidPassword(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);


    return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumber;


}


function check() {
    const username = document.getElementById('new-username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (!username || !email || !password || !confirmPassword) {
        showPopup('All fields are required.', 'amber', true);
        return false;
    }

    if (!isValidEmail(email)) {
        showPopup('Please enter a valid email address.', 'error', true);
        return false;
    }


    if (!isValidPassword(password)) {
        showPopup('Password must be at least 8 characters long and include an uppercase letter, lowercase letter and a number.', 'error', true);
        return false;
    }

    if (password !== confirmPassword) {
        showPopup('Passwords do not match.', 'error', true);
        return false;
    }


    return true;

}

async function register(){
    try{
        
        const username = document.getElementById('new-username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('new-password').value;
    
        const userData=await postRequest(username,email,password);
        console.log('user was registered successfully: ',userData);

        showPopup('Registration successful! Redirecting...', 'success', true);
        setTimeout(() => {
            window.location.href = '/pages/landing/login/login.html';
        }, 2000);
        
    
        }catch(error){
            console.error('and error has occured: '+error);
            throw error;
        }
}

document.querySelector('.signin').addEventListener('click', async function(){
    
    const checked=check();
    
    if(!checked){
        return;
    }

    register();
    
})

