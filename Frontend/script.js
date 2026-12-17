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

    ShowOrder();
}
*/


function ShowOrder() {
    table.innerHTML = "";

    let text = document.getElementById("search").value.toLowerCase();
    let status = document.getElementById("filter").value;
    
    for (let i = 0; i < Orders.length; i++) {
        const Order = Orders[i];

        const found = Order.customer.toLowerCase().includes(text)
        if (found && (status === "All" || Order.status === status)) {
            const row = document.createElement("tr");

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
