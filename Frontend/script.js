const table = document.getElementById("ordersTable");
const form = document.getElementById("orderForm");
const message = document.getElementById("message");

const API = "http://localhost:3000";
let Orders = [];

const DefualtOrder = [
    {
        Id: 1001,
        customer: "Arad",
        product: "Laptop",
        quantity: 1,
        price: "1000$",
        status: "Processing",
        date: "24-12-2024"
    }
];

/*
async function loadOrders() {
    try {
        //const response = await fetch("")
        if (!response.ok) {
            throw new Error("faild tp load Orders!")
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error("Invalid JSON format")
        }
    } catch(error) {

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

