const customer = document.querySelector('.customer');
const staff = document.querySelector('.staff');
const body = document.body;

customer.addEventListener('mouseenter', function() {
    body.classList.add('customer-background');
    body.classList.remove('staff-background');
    staff.style.visibility = 'hidden';
});

staff.addEventListener('mouseenter', function() {
    body.classList.add('staff-background');
    body.classList.remove('customer-background');
    customer.style.visibility = 'hidden';
});

customer.addEventListener('mouseleave', function() {
    body.classList.remove('customer-background');
    staff.style.visibility = 'visible';
});

staff.addEventListener('mouseleave', function() {
    body.classList.remove('staff-background');
    customer.style.visibility = 'visible';
});
