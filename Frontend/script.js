const table = document.getElementById('orderTable');
const form = document.getElementById('orderForm');

let editId = null;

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
        const response = await fetch("")

    } catch(error) {

    }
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

            table.appendChild(row)
        }

    }
}

