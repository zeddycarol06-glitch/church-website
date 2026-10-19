// Check if board admin is logged in
if (sessionStorage.getItem("boardAdminLoggedIn") !== "true") {
    window.location.href = "index.html";
}

// Logout functionality
document.getElementById("treasuryLogout").addEventListener("click", function(e) {
    e.preventDefault();
    sessionStorage.removeItem("boardAdminLoggedIn");
    localStorage.removeItem("isAdminLoggedIn");
    window.location.href = "index.html";
});

// Tab functionality
const tabBtns = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

tabBtns.forEach(btn => {
    btn.addEventListener("click", function() {
        const tab = this.dataset.tab;
        
        tabBtns.forEach(b => b.classList.remove("active"));
        tabContents.forEach(c => c.classList.remove("active"));
        
        this.classList.add("active");
        document.getElementById(tab).classList.add("active");
    });
});

// Financial data
let totalTithes = parseFloat(localStorage.getItem("totalTithes") || "0");
let totalOfferings = parseFloat(localStorage.getItem("totalOfferings") || "0");
let totalExpenses = parseFloat(localStorage.getItem("totalExpensesTreasury") || "0");

// Update displays
updateTreasurySummary();
loadMpesaPayments();

// Tithes Form
document.getElementById("titheForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    const name = document.getElementById("memberName").value;
    const amount = parseFloat(document.getElementById("titheAmount").value);
    const date = document.getElementById("titheDate").value;
    
    if (name && amount && date) {
        const tithe = { name, amount, date };
        const tithes = JSON.parse(localStorage.getItem("tithes") || "[]");
        tithes.unshift(tithe);
        localStorage.setItem("tithes", JSON.stringify(tithes));
        
        totalTithes += amount;
        localStorage.setItem("totalTithes", totalTithes);
        
        document.getElementById("titheForm").reset();
        alert("Tithe recorded successfully!");
        loadTithes();
        updateTreasurySummary();
    }
});

function loadTithes() {
    const tithes = JSON.parse(localStorage.getItem("tithes") || "[]");
    const list = document.getElementById("tithesList");
    
    if (tithes.length === 0) {
        list.innerHTML = '<p class="no-records">No tithes recorded yet.</p>';
    } else {
        list.innerHTML = tithes.map(t => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${escapeHtml(t.name)}</strong>
                    <span>KSh ${t.amount.toLocaleString()}</span>
                    <span class="record-meta">${t.date}</span>
                </div>
            </div>
        `).join("");
    }
}

// Offerings Form
document.getElementById("offeringForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    const type = document.getElementById("offeringType").value;
    const amount = parseFloat(document.getElementById("offeringAmount").value);
    const date = document.getElementById("offeringDate").value;
    
    if (type && amount && date) {
        const offering = { type, amount, date };
        const offerings = JSON.parse(localStorage.getItem("offerings") || "[]");
        offerings.unshift(offering);
        localStorage.setItem("offerings", JSON.stringify(offerings));
        
        totalOfferings += amount;
        localStorage.setItem("totalOfferings", totalOfferings);
        
        document.getElementById("offeringForm").reset();
        alert("Offering recorded successfully!");
        loadOfferings();
        updateTreasurySummary();
    }
});

function loadOfferings() {
    const offerings = JSON.parse(localStorage.getItem("offerings") || "[]");
    const list = document.getElementById("offeringsList");
    
    if (offerings.length === 0) {
        list.innerHTML = '<p class="no-records">No offerings recorded yet.</p>';
    } else {
        list.innerHTML = offerings.map(o => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${escapeHtml(o.type)}</strong>
                    <span>KSh ${o.amount.toLocaleString()}</span>
                    <span class="record-meta">${o.date}</span>
                </div>
            </div>
        `).join("");
    }
}

// Expenses Form
document.getElementById("expenseForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    const category = document.getElementById("expenseCategory").value;
    const amount = parseFloat(document.getElementById("expenseAmount").value);
    const date = document.getElementById("expenseDate").value;
    const desc = document.getElementById("expenseDesc").value;
    
    if (category && amount && date) {
        const expense = { category, amount, date, desc };
        const expenses = JSON.parse(localStorage.getItem("expenses") || "[]");
        expenses.unshift(expense);
        localStorage.setItem("expenses", JSON.stringify(expenses));
        
        totalExpenses += amount;
        localStorage.setItem("totalExpensesTreasury", totalExpenses);
        
        document.getElementById("expenseForm").reset();
        alert("Expense recorded successfully!");
        loadExpenses();
        updateTreasurySummary();
    }
});

function loadExpenses() {
    const expenses = JSON.parse(localStorage.getItem("expenses") || "[]");
    const list = document.getElementById("expensesList");
    
    if (expenses.length === 0) {
        list.innerHTML = '<p class="no-records">No expenses recorded yet.</p>';
    } else {
        list.innerHTML = expenses.map(e => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${escapeHtml(e.category)}</strong>
                    <span class="expense-text">-KSh ${e.amount.toLocaleString()}</span>
                    <span class="record-meta">${e.date}</span>
                    ${e.desc ? `<p>${escapeHtml(e.desc)}</p>` : ''}
                </div>
            </div>
        `).join("");
    }
}

// M-Pesa Payment Handling
const mpesaForm = document.getElementById("mpesaPaymentForm");
if (mpesaForm) {
    mpesaForm.addEventListener("submit", function(e) {
        e.preventDefault();
        
        const payment = {
            id: Date.now(),
            payerName: document.getElementById("mpesaPayerName").value,
            phone: document.getElementById("mpesaPhone").value,
            paymentType: document.getElementById("mpesaPaymentType").value,
            amount: parseFloat(document.getElementById("mpesaAmount").value),
            transactionId: document.getElementById("mpesaTransactionId").value,
            date: document.getElementById("mpesaDate").value
        };
        
        // Save payment
        const mpesaPayments = JSON.parse(localStorage.getItem("mpesaPayments") || "[]");
        mpesaPayments.unshift(payment);
        localStorage.setItem("mpesaPayments", JSON.stringify(mpesaPayments));
        
        // If tithe or offering, also record in respective categories
        if (payment.paymentType === "Tithe") {
            const tithes = JSON.parse(localStorage.getItem("tithes") || "[]");
            tithes.unshift({
                id: Date.now(),
                name: payment.payerName,
                amount: payment.amount,
                date: payment.date,
                paymentMethod: "M-Pesa"
            });
            localStorage.setItem("tithes", JSON.stringify(tithes));
        } else if (payment.paymentType === "Offering") {
            const offerings = JSON.parse(localStorage.getItem("offerings") || "[]");
            offerings.unshift({
                id: Date.now(),
                type: "M-Pesa Offering",
                amount: payment.amount,
                date: payment.date,
                paymentMethod: "M-Pesa"
            });
            localStorage.setItem("offerings", JSON.stringify(offerings));
        } else if (payment.paymentType === "Building Fund") {
            const offerings = JSON.parse(localStorage.getItem("offerings") || "[]");
            offerings.unshift({
                id: Date.now(),
                type: "Building Fund (M-Pesa)",
                amount: payment.amount,
                date: payment.date,
                paymentMethod: "M-Pesa"
            });
            localStorage.setItem("offerings", JSON.stringify(offerings));
        }
        
        mpesaForm.reset();
        alert("M-Pesa payment recorded successfully! Thank you for your giving!");
        loadMpesaPayments();
        updateTreasurySummary();
    });
}

function loadMpesaPayments() {
    const list = document.getElementById("mpesaList");
    if (!list) return;
    
    const payments = JSON.parse(localStorage.getItem("mpesaPayments") || "[]");
    
    if (payments.length === 0) {
        list.innerHTML = '<p class="no-records">No M-Pesa payments recorded yet.</p>';
    } else {
        list.innerHTML = payments.map(p => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${escapeHtml(p.payerName)}</strong>
                    <span class="income-text">+KSh ${p.amount.toLocaleString()}</span>
                    <span class="record-meta">${p.date}</span>
                    <p><strong>Type:</strong> ${escapeHtml(p.paymentType)}</p>
                    <p><strong>Phone:</strong> ${escapeHtml(p.phone)}</p>
                    <p><strong>Transaction ID:</strong> ${escapeHtml(p.transactionId)}</p>
                </div>
            </div>
        `).join("");
    }
}

function updateTreasurySummary() {
    const balance = (totalTithes + totalOfferings) - totalExpenses;
    
    document.getElementById("totalTithes").textContent = "KSh " + totalTithes.toLocaleString();
    document.getElementById("totalOfferings").textContent = "KSh " + totalOfferings.toLocaleString();
    document.getElementById("totalIncomeTreasury").textContent = "KSh " + (totalTithes + totalOfferings).toLocaleString();
    document.getElementById("treasuryBalance").textContent = "KSh " + balance.toLocaleString();
    
    document.getElementById("totalIncomeDisplay").textContent = "KSh " + (totalTithes + totalOfferings).toLocaleString();
    document.getElementById("totalExpensesDisplay").textContent = "KSh " + totalExpenses.toLocaleString();
    document.getElementById("netBalance").textContent = "KSh " + balance.toLocaleString();
}

function generateReport() {
    const type = document.getElementById("reportType").value;
    const year = document.getElementById("reportYear").value;
    
    const tithes = JSON.parse(localStorage.getItem("tithes") || "[]");
    const offerings = JSON.parse(localStorage.getItem("offerings") || "[]");
    const expenses = JSON.parse(localStorage.getItem("expenses") || "[]");
    
    let report = `<h3>${type.charAt(0).toUpperCase() + type.slice(1)} Report - ${year}</h3>`;
    report += `<p><strong>Total Tithes:</strong> KSh ${totalTithes.toLocaleString()}</p>`;
    report += `<p><strong>Total Offerings:</strong> KSh ${totalOfferings.toLocaleString()}</p>`;
    report += `<p><strong>Total Expenses:</strong> KSh ${totalExpenses.toLocaleString()}</p>`;
    report += `<p><strong>Net Balance:</strong> KSh ${(totalTithes + totalOfferings - totalExpenses).toLocaleString()}</p>`;
    
    document.getElementById("reportOutput").innerHTML = report;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Load data on page load
loadTithes();
loadOfferings();
loadExpenses();
