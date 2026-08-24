document.querySelectorAll(".faq-question").forEach(item => {
    item.addEventListener("click", () => {
        item.parentNode.classList.toggle("open");
    });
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

document.querySelector(".btn-order").addEventListener("click", function () {
    showPopup('STEPS TO ORDER OUR FOOD \n 1) SIGN IN\n 2) GO TO MENU\n3) ADD ITEMS TO CART\n4)CHECKOUT', 'success');
});

document.querySelector(".close-btn").addEventListener("click", function () {
    closePopup();
});


function isInViewport(element, isContact = false) {
    const rect = element.getBoundingClientRect();
    const threshold = window.innerHeight * 0.5;

    if (isContact) {
        
        return rect.top <= window.innerHeight && rect.bottom >= 0;
    } else {
  
        return rect.top <= threshold && rect.bottom >= threshold;
    }
}

function updateActiveHeader() {
    const dotwSection = document.getElementById('dotw');
    const contactSection = document.getElementById('contact');
    const dotwButton = document.querySelector('.header-middle[href="#dotw"]');
    const contactButton = document.querySelector('.header-middle[href="#contact"]');

    dotwButton?.classList.remove('active');
    contactButton?.classList.remove('active');

    if (isInViewport(dotwSection)) {
        dotwButton?.classList.add('active');
    } else if (isInViewport(contactSection, true)) {
        contactButton?.classList.add('active');
    }
}

window.addEventListener('scroll', updateActiveHeader);

document.addEventListener('DOMContentLoaded', updateActiveHeader);