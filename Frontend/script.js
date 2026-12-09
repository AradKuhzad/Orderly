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
            </button> 
            </td>
            `;

            table.appendChild(row)
        }

    }
}

