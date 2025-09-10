// lets get the inputs
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const errorMessage = document.getElementById('error-message');
const form = document.querySelector('form');

// user credentials
const userCredentials = [
    // Lab Scientists (5)
    {
        "email": "antwi@lims.com",
        "password": "Wisdom123",
        "username": "John Antwi",
        "role": "Lab Scientist"
    },
    {
        "email": "jane.smith@lims.com",
        "password": "LabTech456",
        "username": "Jane Smith",
        "role": "Lab Scientist"
    },
    {
        "email": "robert.chen@lims.com",
        "password": "Scientist789",
        "username": "Robert Chen",
        "role": "Lab Scientist"
    },
    {
        "email": "emily.davis@lims.com",
        "password": "LabWork2024",
        "username": "Emily Davis",
        "role": "Lab Scientist"
    },
    {
        "email": "michael.brown@lims.com",
        "password": "TestLab123",
        "username": "Michael Brown",
        "role": "Lab Scientist"
    },
    
    // Receptionists (3)
    {
        "email": "mike.johnson@lims.com",
        "password": "Reception123",
        "username": "Mike Johnson",
        "role": "Receptionist"
    },
    {
        "email": "lisa.garcia@lims.com",
        "password": "FrontDesk456",
        "username": "Lisa Garcia",
        "role": "Receptionist"
    },
    {
        "email": "alex.wilson@lims.com",
        "password": "Welcome789",
        "username": "Alex Wilson",
        "role": "Receptionist"
    },
    
    // Admins (2)
    {
        "email": "sarah.manager@lims.com",
        "password": "Admin2024",
        "username": "Sarah Manager",
        "role": "Admin"
    },
    {
        "email": "david.admin@lims.com",
        "password": "SuperAdmin789",
        "username": "David Wilson",
        "role": "Admin"
    }
];
// we have the form element so lets add an event listener to the submit button
form.addEventListener('submit', function(event) {
    event.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    // for error message
    if(!email || !password){
        errorMessage.innerText = "Enter a valid Username or Password";
        errorMessage.style.display = "block";
        return;
    }
    const user = userCredentials.find(user =>
        user.email === email && user.password === password
    );
    
    if (user) {
        errorMessage.style.display ="none";
        window.location.href = 'dashboard.html';
        // st s nf n lcal storage
        localStorage.setItem('limsUser',JSON.stringify({
            username: user.username,
            role: user.role
        }))
    } else {
        errorMessage.innerText = "Enter a valid Username or Password";
        errorMessage.style.display = "block";
        passwordInput.value = ""; // Clear password field after failed login
    }
});
