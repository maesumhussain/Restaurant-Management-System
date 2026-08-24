const stars = document.querySelectorAll('.fa-star-o, .fa-star');
const ratingInput = document.getElementById('rating');
const reviewForm = document.getElementById('review-form');
const reviewsContainer = document.getElementById('reviews-container');
let isAdminMode = false;
const API_BASE_URL = 'http://localhost:8080/api/reviews';

document.addEventListener('DOMContentLoaded', () => {
  updateStars(0);
  loadReviews();
});

stars.forEach(star => {
  star.addEventListener('click', () => {
    const value = star.getAttribute('data-value');
    ratingInput.value = value;
    updateStars(value);
  });

  star.addEventListener('mouseover', () => {
    const value = star.getAttribute('data-value');
    updateStars(value);
  });
});

document.querySelector('.rating').addEventListener('mouseleave', () => {
  const currentValue = ratingInput.value || 0;
  updateStars(currentValue);
});

reviewForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const firstName = document.getElementById('fname').value.trim();
  const lastName = document.getElementById('lname').value.trim();
  const rating = parseInt(ratingInput.value);
  const reviewText = document.getElementById('review-text').value.trim();

  if (!firstName || !lastName) {
    alert('Please enter both first and last name');
    return;
  }

  if (!rating || rating < 1 || rating > 5) {
    alert('Please select a rating between 1 and 5 stars');
    return;
  }

  if (!reviewText) {
    alert('Please enter your review text');
    return;
  }

  const review = {
    firstName,
    lastName,
    rating,
    text: reviewText
  };

  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(review)
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const savedReview = await response.json();

    displayReview(savedReview);

    reviewForm.reset();
    ratingInput.value = 0;
    updateStars(0);

    setTimeout(() => {
      reviewsContainer.scrollIntoView({ behavior: 'smooth' });
    }, 300);

  } catch (error) {
    console.error('Error submitting review:', error);
    alert('Error submitting review. Please try again later.');
  }
});

function updateStars(value) {
  stars.forEach(star => {
    const starValue = star.getAttribute('data-value');
    if (starValue <= value) {
      star.classList.add('fa-star');
      star.classList.remove('fa-star-o');
    } else {
      star.classList.add('fa-star-o');
      star.classList.remove('fa-star');
    }
  });
}

async function loadReviews() {
  try {
    const response = await fetch(API_BASE_URL);

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const reviews = await response.json();

    reviewsContainer.innerHTML = '';

    reviews.forEach(review => displayReview(review));

  } catch (error) {
    console.error('Error loading reviews:', error);
    reviewsContainer.innerHTML = '<p>Error loading reviews. Please try refreshing the page.</p>';
  }
}

function displayReview(review) {
  const reviewElement = document.createElement('div');
  reviewElement.className = 'review-card';
  reviewElement.dataset.id = review.id;

  let starsHtml = '';
  for (let i = 1; i <= 5; i++) {
    starsHtml += `<span class="fa ${i <= review.rating ? 'fa-star' : 'fa-star-o'}"></span>`;
  }

  reviewElement.innerHTML = `
        <div class="review-header">
            <div class="review-name">${review.firstName} ${review.lastName}</div>
            <div class="review-date">${review.date}</div>
        </div>
        <div class="review-rating">${starsHtml}</div>
        <div class="review-content">${review.text}</div>
    `;

  reviewsContainer.prepend(reviewElement);
}

async function deleteReview(reviewId) {
  if (!confirm('Are you sure you want to delete this review?')) return;

  try {
    const response = await fetch(`${API_BASE_URL}/${reviewId}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const reviewElement = document.querySelector(`.review-card[data-id="${reviewId}"]`);
    if (reviewElement) {
      reviewElement.remove();
    }

  } catch (error) {
    console.error('Error deleting review:', error);
    alert('Error deleting review. Please try again.');
  }
}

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
  showPopup('STEPS TO ORDER OUR FOOD \n 1) GO TO MENU\n2) ADD ITEMS TO CART\n3)CHECKOUT', 'success');
});

document.querySelector(".close-btn").addEventListener("click", function () {
  closePopup();
});