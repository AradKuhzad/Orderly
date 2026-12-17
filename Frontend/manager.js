
const table = document.getElementById("usersTable");
const message = document.getElementById("message");

const API = "http://localhost:3000";

const token = localStorage.getItem("token");

let Users = [];

// Send an authenticated request to the backend
async function apiRequest(url) {
    const response = await fetch(`${API}${url}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (response.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        throw new Error("Unauthorized");
    }

    if (!response.ok) {
        throw new Error(data.error || "Request failed");
    }

    return data;
}

// Load the current user's profile and check manager access
async function loadProfile() {
    const data = await apiRequest("/profile");

    if (data.user.role !== "manager") {
        window.location.href = "user.html";
        return false;
    }

    document.getElementById("profile").textContent =
        data.user.username;

    return true;
}

// Fetch all users from the backend
async function loadUsers() {
    const data = await apiRequest("/users");

    Users = data.users;

    ShowUsers();
}

// Display users in the table
function ShowUsers() {
    table.innerHTML = "";

    const search = document.getElementById("search")
        .value.toLowerCase();

    const filter = document.getElementById("filter").value;

    const filteredUsers = Users.filter(user => {
        const found =
            user.username.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search);

        const roleMatches =
            filter === "All" ||
            user.role.toLowerCase() === filter.toLowerCase();

        return found && roleMatches;
    });

    for (const user of filteredUsers) {
        const row = document.createElement("tr");

        const values = [
            user.id,
            user.username,
            user.email,
            user.role
        ];

        for (const value of values) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        }

        table.appendChild(row);
    }
}

// Search users
document.getElementById("search")
    .addEventListener("input", ShowUsers);

// Filter users by role
document.getElementById("filter")
    .addEventListener("change", ShowUsers);

// Log out the current user
document.getElementById("logout-form").addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "login.html";
});

// Initialize the manager page
async function init() {
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        const isManager = await loadProfile();

        if (!isManager) return;

        await loadUsers();

    } catch (error) {
        message.textContent = error.message;
        console.error(error);
    }
}

init();
