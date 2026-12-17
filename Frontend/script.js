const table = document.getElementById("ordersTable");
const form = document.getElementById("orderForm");
const message = document.getElementById("message");

const API = "http://localhost:3000";

let Orders = [];
let currentUser = null;

const token = localStorage.getItem("token");
async function apiRequest(url, options = {}) {
    const response = await fetch(`${API}${url}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...options.headers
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


async function loadProfile() {
    const data = await apiRequest("/profile");

    currentUser = data.user;

    document.getElementById("profile").textContent =
        currentUser.username;
}


async function loadOrders() {
    const data = await apiRequest("/orders");

    Orders = data.orders;

    ShowOrder();
}
*/


function ShowOrder() {
    table.innerHTML = "";

    const search = document.getElementById("search")
        .value.toLowerCase();

    const status = document.getElementById("filter").value;
    const sort = document.getElementById("sort").value;

    let filteredOrders = Orders.filter(order => {
        const found = order.product.toLowerCase().includes(search);

        return found &&
            (status === "All" || order.status === status);
    });

    if (sort === "price") {
        filteredOrders.sort((a, b) => a.price - b.price);
    }

    if (sort === "date") {
        filteredOrders.sort((a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        );
    }

    for (const order of filteredOrders) {
        const row = document.createElement("tr");

        const values = [
            order.id,
            currentUser.username,
            order.product,
            order.quantity,
            order.price,
            order.status,
            order.created_at
        ];

        for (const value of values) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        }

        table.appendChild(row);
    }
}


document.getElementById("addbtn").addEventListener("click", () => {
    form.classList.remove("hidden");
});


document.getElementById("cancelBtn").addEventListener("click", () => {
    form.classList.add("hidden");
    form.reset();
});


form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const product = document.getElementById("product").value.trim();
    const quantity = Number(document.getElementById("quantity").value);
    const price = Number(document.getElementById("price").value);

    try {
        await apiRequest("/orders", {
            method: "POST",
            body: JSON.stringify({
                product,
                quantity,
                price
            })
        });

        message.textContent = "Order created successfully!";

        form.reset();
        form.classList.add("hidden");

        await loadOrders();

    } catch (error) {
        message.textContent = error.message;
    }
});


document.getElementById("search")
    .addEventListener("input", ShowOrder);

    
document.getElementById("filter")
    .addEventListener("change", ShowOrder);

document.getElementById("sort")
    .addEventListener("change", ShowOrder);

document.getElementById("logout-form").addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "login.html";
});


async function init() {
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        await loadProfile();
        await loadOrders();
    } catch (error) {
        message.textContent = error.message;
    }
}

init();
