
const form = document.getElementById("loginForm");

const API = "http://localhost:3000";

// Handle login form submission
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
        // Send login information to the backend
        const response = await fetch(`${API}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Login failed");
        }

        // Store the authentication token
        localStorage.setItem("token", data.token);

        // Get the current user's profile
        const profileResponse = await fetch(`${API}/profile`, {
            headers: {
                Authorization: `Bearer ${data.token}`
            }
        });

        const profileData = await profileResponse.json();

        if (!profileResponse.ok) {
            throw new Error("Failed to load profile");
        }

        // Redirect the user based on their role
        if (profileData.user.role === "manager") {
            window.location.href = "../../manager.html";
        } else {
            window.location.href = "../../user.html";
        }

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
});
