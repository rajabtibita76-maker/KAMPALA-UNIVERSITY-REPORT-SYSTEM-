
// SMART KITCHEN MANAGEMENT SYSTEM

// Load saved data
let inventory = JSON.parse(localStorage.getItem("inventory")) || [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

// Save data
function saveData() {
    localStorage.setItem("inventory", JSON.stringify(inventory));
    localStorage.setItem("orders", JSON.stringify(orders));
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

// Prevent HTML injection
function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Format Ugandan currency
function money(amount) {
    return "UGX " + Number(amount).toLocaleString("en-UG");
}

// Navigate between sections
function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
    });

    document.getElementById(sectionId).classList.add("active");
}

// Add ingredient
document.getElementById("inventoryForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("itemName").value.trim();
    const quantity = Number(document.getElementById("itemQuantity").value);
    const unit = document.getElementById("itemUnit").value.trim();

    if (!name || !unit || !Number.isFinite(quantity) || quantity <= 0) {
        alert("Enter valid ingredient details.");
        return;
    }

    inventory.push({
        id: Date.now() + Math.random(),
        name,
        quantity,
        unit
    });

    saveData();
    renderInventory();
    updateDashboard();
    this.reset();
});

// Display ingredients
function renderInventory(search = "") {
    const list = document.getElementById("inventoryList");

    const filtered = inventory.filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase())
    );

    list.innerHTML = filtered.map(item => `
        <tr>
            <td>${safeText(item.name)}</td>
            <td>${item.quantity}</td>
            <td>${safeText(item.unit)}</td>
            <td>
                <button class="action-btn delete-btn"
                    data-type="inventory" data-id="${item.id}">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");

    if (!filtered.length) {
        list.innerHTML = `<tr><td colspan="4">No ingredients found.</td></tr>`;
    }
}

// Search ingredients
document.getElementById("inventorySearch").addEventListener("input", function() {
    renderInventory(this.value);
});

// Add food order
document.getElementById("orderForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const customer = document.getElementById("customerName").value.trim();
    const food = document.getElementById("foodName").value.trim();
    const amount = Number(document.getElementById("orderAmount").value);

    if (!customer || !food || !Number.isFinite(amount) || amount <= 0) {
        alert("Enter valid order details.");
        return;
    }

    orders.push({
        id: Date.now() + Math.random(),
        customer,
        food,
        amount,
        status: "Pending"
    });

    saveData();
    renderOrders();
    updateDashboard();
    this.reset();
});

// Display orders
function renderOrders() {
    const list = document.getElementById("orderList");

    list.innerHTML = orders.map(order => `
        <tr>
            <td>${safeText(order.customer)}</td>
            <td>${safeText(order.food)}</td>
            <td>${money(order.amount)}</td>
            <td class="status">${safeText(order.status)}</td>
            <td>
                ${order.status === "Pending" ? `
                    <button class="action-btn complete-btn"
                        data-type="complete" data-id="${order.id}">
                        Complete
                    </button>
                ` : ""}
                <button class="action-btn delete-btn"
                    data-type="orders" data-id="${order.id}">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");

    if (!orders.length) {
        list.innerHTML = `<tr><td colspan="5">No orders available.</td></tr>`;
    }
}

// Add expense
document.getElementById("expenseForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("expenseName").value.trim();
    const amount = Number(document.getElementById("expenseAmount").value);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("Enter valid expense details.");
        return;
    }

    expenses.push({
        id: Date.now() + Math.random(),
        name,
        amount
    });

    saveData();
    renderExpenses();
    updateDashboard();
    this.reset();
});

// Display expenses
function renderExpenses() {
    const list = document.getElementById("expenseList");

    list.innerHTML = expenses.map(expense => `
        <tr>
            <td>${safeText(expense.name)}</td>
            <td>${money(expense.amount)}</td>
            <td>
                <button class="action-btn delete-btn"
                    data-type="expenses" data-id="${expense.id}">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");

    if (!expenses.length) {
        list.innerHTML = `<tr><td colspan="3">No expenses recorded.</td></tr>`;
    }
}

// Handle delete and complete buttons
document.addEventListener("click", function(e) {
    const button = e.target.closest("button[data-type]");
    if (!button) return;

    const id = Number(button.dataset.id);
    const type = button.dataset.type;

    if (type === "complete") {
        const order = orders.find(item => item.id === id);

        if (order) {
            order.status = "Completed";
        }
    } else {
        if (!confirm("Are you sure you want to delete this record?")) {
            return;
        }

        if (type === "inventory") {
            inventory = inventory.filter(item => item.id !== id);
        }

        if (type === "orders") {
            orders = orders.filter(item => item.id !== id);
        }

        if (type === "expenses") {
            expenses = expenses.filter(item => item.id !== id);
        }
    }

    saveData();
    renderInventory(document.getElementById("inventorySearch").value);
    renderOrders();
    renderExpenses();
    updateDashboard();
});

// Update dashboard statistics
function updateDashboard() {
    document.getElementById("totalItems").textContent = inventory.length;

    document.getElementById("totalOrders").textContent = orders.length;

    const total = expenses.reduce((sum, item) => sum + item.amount, 0);

    document.getElementById("totalExpenses").textContent = money(total);

    const lowStock = document.getElementById("lowStock");

    const lowItems = inventory.filter(item => item.quantity <= 5);

    if (lowItems.length === 0) {
        lowStock.innerHTML = "<p>All ingredients have sufficient stock.</p>";
    } else {
        lowStock.innerHTML = lowItems.map(item => `
            <div class="low-stock">
                <strong>${safeText(item.name)}</strong> -
                Only ${item.quantity} ${safeText(item.unit)} remaining.
            </div>
        `).join("");
    }
}

// Initialize website
function initializeWebsite() {
    renderInventory();
    renderOrders();
    renderExpenses();
    updateDashboard();
}

initializeWebsite();


