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

            row.innerHTML = `
            <td>${Order.Id}</td>
            <td>${Order.customer}</td>
            <td>${Order.product}</td>
            <td>${Order.quantity}</td>
            <td>${Order.price}</td>
            <td>${Order.date}</td>
            <td>
            <button type="button" onclick="editOrder(${Order.Id})">
            Edit
            </button> 
            </td>
            `;

            table.appendChild(row);
        }

    }
}

