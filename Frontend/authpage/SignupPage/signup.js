
const form = document.getElementById("signupForm");

const API = "http://localhost:3000";

// Handle signup form submission
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Check if passwords match
    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }

    try {
        // Send registration information to the backend
        const response = await fetch(`${API}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Registration failed");
        }

        // Show success message
        alert("Account created successfully!");

        // Redirect to the login page
        window.location.href = "../LoginPage/login.html";

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
});




