
const API = "/api/expenses";
let expenses = [];
let editingId = null;

const $ = (id) => document.getElementById(id);
const money = (value) => "₹" + Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

const modal = $("expenseModal");
const form = $("expenseForm");

function openModal(expense = null) {
    editingId = expense ? expense.id : null;
    form.reset();
    $("modalTitle").textContent = expense ? "Edit expense" : "Add an expense";
    $("saveButton").textContent = expense ? "Update expense" : "Save expense";
    $("expenseDate").value = expense
        ? expense.expense_date
        : new Date().toISOString().slice(0, 10);

    if (expense) {
        $("title").value = expense.title;
        $("amount").value = expense.amount;
        $("category").value = expense.category;
    }

    $("formMessage").textContent = "";
    modal.classList.add("show");
}

function closeModal() {
    modal.classList.remove("show");
    editingId = null;
}

$("openModal").addEventListener("click", () => openModal());
$("closeModal").addEventListener("click", closeModal);
$("cancelModal").addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
});

async function loadExpenses() {
    try {
        const response = await fetch(API);
        if (!response.ok) throw new Error("Could not load expenses.");
        expenses = await response.json();
        renderDashboard();
    } catch (error) {
        $("expenseTable").innerHTML =
            `<tr><td colspan="5" class="empty-table">${error.message}</td></tr>`;
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payload = {
        title: $("title").value.trim(),
        amount: Number($("amount").value),
        category: $("category").value,
        expense_date: $("expenseDate").value
    };

    const url = editingId ? `${API}/${editingId}` : API;
    const method = editingId ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.error || "Something went wrong.");

        closeModal();
        await loadExpenses();
    } catch (error) {
        $("formMessage").textContent = error.message;
    }
});

async function deleteExpense(id) {
    if (!confirm("Are you sure you want to delete this expense?")) return;

    try {
        const response = await fetch(`${API}/${id}`, { method: "DELETE" });
        const result = await response.json();

        if (!response.ok) throw new Error(result.error || "Delete failed.");

        await loadExpenses();
    } catch (error) {
        alert(error.message);
    }
}

function renderDashboard() {
    const total = expenses.reduce((sum, item) => sum + Number(item.amount), 0);

    const now = new Date();
    const thisMonth = expenses.filter(item => {
        const d = new Date(item.expense_date + "T00:00:00");
        return d.getMonth() === now.getMonth() &&
               d.getFullYear() === now.getFullYear();
    });

    const monthTotal = thisMonth.reduce((sum, item) => sum + Number(item.amount), 0);
    const days = Math.max(now.getDate(), 1);

    $("totalAmount").textContent = money(total);
    $("monthAmount").textContent = money(monthTotal);
    $("transactionCount").textContent = expenses.length;
    $("dailyAverage").textContent = money(monthTotal / days);

    $("insightCount").textContent = expenses.length;
    $("highestExpense").textContent = money(
        expenses.length ? Math.max(...expenses.map(e => Number(e.amount))) : 0
    );

    const categories = {};
    expenses.forEach(item => {
        categories[item.category] = (categories[item.category] || 0) + Number(item.amount);
    });

    const sorted = Object.entries(categories).sort((a, b) => b[1] - a[1]);
    $("topCategory").textContent = sorted.length ? sorted[0][0] : "—";
    $("categoryCount").textContent = sorted.length;

    renderChart(sorted, total);
    renderTable();
}

function renderChart(categories, total) {
    const chart = $("categoryChart");
    const colors = ["#a9d979", "#a8c5ed", "#e8bd8b", "#c6b1e9", "#e5a9a9", "#9bd3c4", "#d6dba0", "#b7b9c4"];

    if (!categories.length) {
        chart.innerHTML = '<div class="empty-chart">Add expenses to see your spending breakdown.</div>';
        $("chartLegend").textContent = "Your category breakdown will appear here.";
        return;
    }

    chart.innerHTML = categories.map(([name, value], index) => {
        const percent = total ? (value / total) * 100 : 0;
        return `
            <div class="chart-row">
                <span>${escapeHTML(name)}</span>
                <div class="chart-track">
                    <div class="chart-fill" style="width:${percent}%;background:${colors[index % colors.length]}"></div>
                </div>
                <strong>${money(value)}</strong>
            </div>`;
    }).join("");

    $("chartLegend").textContent =
        `${categories.length} categories · ${money(total)} total spending`;
}

function renderTable() {
    const query = $("searchInput").value.toLowerCase();
    const category = $("categoryFilter").value;

    const filtered = expenses.filter(item =>
        item.title.toLowerCase().includes(query) &&
        (!category || item.category === category)
    );

    $("showingCount").textContent = `Showing ${filtered.length} transactions`;

    if (!filtered.length) {
        $("expenseTable").innerHTML =
            '<tr><td colspan="5" class="empty-table">No expenses found. Add your first expense!</td></tr>';
        return;
    }

    $("expenseTable").innerHTML = filtered.map(item => `
        <tr>
            <td>
                <div class="expense-title">${escapeHTML(item.title)}</div>
                <div class="expense-subtitle">Transaction #${item.id}</div>
            </td>
            <td><span class="category-tag">${escapeHTML(item.category)}</span></td>
            <td>${formatDate(item.expense_date)}</td>
            <td class="amount-cell">${money(item.amount)}</td>
            <td>
                <button class="action-btn" data-action="edit" data-id="${item.id}">Edit</button>
                <button class="action-btn delete-btn" data-action="delete" data-id="${item.id}">Delete</button>
            </td>
        </tr>
    `).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#039;"
    })[char]);
}

function formatDate(value) {
    return new Date(value + "T00:00:00").toLocaleDateString("en-IN", {
        day: "2-digit", month: "short", year: "numeric"
    });
}

$("expenseTable").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.dataset.id);
    const expense = expenses.find(item => item.id === id);

    if (button.dataset.action === "edit" && expense) openModal(expense);
    if (button.dataset.action === "delete") deleteExpense(id);
});

$("searchInput").addEventListener("input", renderTable);
$("categoryFilter").addEventListener("change", renderTable);

loadExpenses();
