// Helper: Get JWT token from localStorage
function getToken() {
  return localStorage.getItem("token");
}
function requireAuth() {
  if (!getToken()) window.location = "login.html";
}

// Chart state and data
let chartType = "line"; // default
let chartPeriod = "day"; // default
let chart; // Chart.js instance
let allExpenses = []; // All expenses from backend

// Group expenses for chart by period
function groupExpenses(expenses, period) {
  if (period === "day") {
    const map = {};
    expenses.forEach(e => {
      map[e.date] = (map[e.date] || 0) + e.amount;
    });
    return {
      labels: Object.keys(map),
      amounts: Object.values(map),
      categories: expenses.map(e => e.category)
    };
  } else if (period === "week") {
    const weekMap = {};
    expenses.forEach(e => {
      const week = getWeek(e.date);
      weekMap[week] = (weekMap[week] || 0) + e.amount;
    });
    return {
      labels: Object.keys(weekMap),
      amounts: Object.values(weekMap),
      categories: expenses.map(e => e.category)
    };
  } else {
    const yearMap = {};
    expenses.forEach(e => {
      const year = e.date.slice(0, 4);
      yearMap[year] = (yearMap[year] || 0) + e.amount;
    });
    return {
      labels: Object.keys(yearMap),
      amounts: Object.values(yearMap),
      categories: expenses.map(e => e.category)
    };
  }
}
function getWeek(dateStr) {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const firstJan = new Date(year, 0, 1);
  const days = Math.floor((d - firstJan) / (24 * 60 * 60 * 1000));
  const week = Math.ceil((days + firstJan.getDay() + 1) / 7);
  return `${year}-W${week}`;
}

function renderChart(type, period, expenses) {
  const chartData = groupExpenses(expenses, period);
  const ctx = document.getElementById('expenseChart').getContext('2d');
  if (chart) chart.destroy();

  if (type === "pie") {
    const categoryTotals = {};
    expenses.forEach(e => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
    });
    chart = new Chart(ctx, {
      type: "pie",
      data: {
        labels: Object.keys(categoryTotals),
        datasets: [{
          data: Object.values(categoryTotals),
          backgroundColor: ['#16a34a', '#dc2626', '#fbbf24', '#6366f1'],
        }]
      }
    });
  } else if (type === "bar") {
    chart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: chartData.labels,
        datasets: [{
          label: "Expenses",
          data: chartData.amounts,
          backgroundColor: "#16a34a"
        }]
      },
      options: { scales: { y: { beginAtZero: true } } }
    });
  } else {
    chart = new Chart(ctx, {
      type: "line",
      data: {
        labels: chartData.labels,
        datasets: [{
          label: "Expenses",
          data: chartData.amounts,
          borderColor: "#2563eb",
          backgroundColor: "rgba(37,99,235,0.1)",
          fill: true,
          tension: 0.3
        }]
      },
      options: { scales: { y: { beginAtZero: true } } }
    });
  }
}

document.addEventListener("DOMContentLoaded", function() {
  // Chart period switcher
  function setPeriodActive(btnId) {
    document.querySelectorAll('.period-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(btnId).classList.add('active');
  }
  if (document.getElementById("day-btn")) {
    document.getElementById("day-btn").onclick = function() {
      chartPeriod = "day";
      setPeriodActive("day-btn");
      renderChart(chartType, chartPeriod, allExpenses);
    };
    document.getElementById("week-btn").onclick = function() {
      chartPeriod = "week";
      setPeriodActive("week-btn");
      renderChart(chartType, chartPeriod, allExpenses);
    };
    document.getElementById("year-btn").onclick = function() {
      chartPeriod = "year";
      setPeriodActive("year-btn");
      renderChart(chartType, chartPeriod, allExpenses);
    };
  }

  // Chart type switcher
  function setActive(btnId) {
    document.querySelectorAll('.chart-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(btnId).classList.add('active');
  }
  if (document.getElementById("pie-btn")) {
    document.getElementById("pie-btn").onclick = function() {
      chartType = "pie";
      setActive("pie-btn");
      renderChart("pie", chartPeriod, allExpenses);
    };
    document.getElementById("bar-btn").onclick = function() {
      chartType = "bar";
      setActive("bar-btn");
      renderChart("bar", chartPeriod, allExpenses);
    };
    document.getElementById("line-btn").onclick = function() {
      chartType = "line";
      setActive("line-btn");
      renderChart("line", chartPeriod, allExpenses);
    };
  }

  // Theme toggle
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.checked = localStorage.getItem("theme") === "dark";
    setTheme(themeToggle.checked);
    themeToggle.onchange = function() {
      setTheme(themeToggle.checked);
      localStorage.setItem("theme", themeToggle.checked ? "dark" : "light");
    };
  }
  function setTheme(isDark) {
    if (isDark) document.body.classList.add("dark");
    else document.body.classList.remove("dark");
  }

  // Sidebar menu logic
  const menuBtn = document.getElementById("menu-btn");
  const sidebar = document.getElementById("sidebar");
  const closeSidebar = document.getElementById("close-sidebar");
  const sidebarLogout = document.getElementById("sidebar-logout");
  const openBudgetModal = document.getElementById("open-budget-modal");
  if (menuBtn && sidebar) menuBtn.onclick = () => sidebar.style.width = "220px";
  if (closeSidebar && sidebar) closeSidebar.onclick = () => sidebar.style.width = "0";
  if (sidebarLogout) sidebarLogout.onclick = () => { localStorage.clear(); window.location = "login.html"; };
  if (openBudgetModal) openBudgetModal.onclick = () => {
    document.getElementById("budget-modal").style.display = "block";
    document.getElementById("budget-message").textContent = "";
    document.getElementById("budget-input").value = "";
    sidebar.style.width = "0";
  };

  // Budget modal logic
  const budgetModal = document.getElementById("budget-modal");
  const closeBudgetModal = document.getElementById("close-budget-modal");
  const budgetForm = document.getElementById("budget-form");
  const budgetInput = document.getElementById("budget-input");
  const budgetMessage = document.getElementById("budget-message");
  if (closeBudgetModal && budgetModal) closeBudgetModal.onclick = () => budgetModal.style.display = "none";
  window.onclick = event => { if (event.target == budgetModal) budgetModal.style.display = "none"; };
  if (budgetForm) {
    budgetForm.onsubmit = function(e) {
      e.preventDefault();
      const username = localStorage.getItem("username");
      const newBudget = parseFloat(budgetInput.value);
      fetch(`/api/users/${username}/budget`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + getToken() },
        body: JSON.stringify({ monthlyBudget: newBudget })
      })
      .then(res => res.ok ? res.text() : Promise.reject("Failed to set budget"))
      .then(msg => {
        budgetMessage.textContent = "Budget updated!";
        setTimeout(() => { budgetModal.style.display = "none"; window.location.reload(); }, 800);
      })
      .catch(() => { budgetMessage.textContent = "Error updating budget."; });
    };
  }

  // Registration
  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", function(e) {
      e.preventDefault();
      const name = document.getElementById("reg-name").value;
      const username = document.getElementById("reg-username").value;
      const password = document.getElementById("reg-password").value;
      fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, password })
      })
      .then(res => res.text())
      .then(msg => {
        localStorage.setItem("name", name);
        document.getElementById("register-message").textContent = msg;
        setTimeout(() => window.location = "login.html", 1000);
      })
      .catch(() => { document.getElementById("register-message").textContent = "Server error"; });
    });
    const backBtn = document.getElementById("back-to-login");
    if (backBtn) backBtn.onclick = () => window.location = "login.html";
  }

  // Login
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
      e.preventDefault();
      const username = document.getElementById("username").value;
      const password = document.getElementById("password").value;
      fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      })
      .then(res => res.json())
      .then(data => {
        if (data.token) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("username", username);
          fetch(`/api/users/${username}`, {
            headers: { "Authorization": "Bearer " + data.token }
          })
          .then(res => res.json())
          .then(user => {
            localStorage.setItem("name", user.name);
            window.location = "index.html";
          });
        } else {
          document.getElementById("login-message").textContent = "Invalid credentials";
        }
      })
      .catch(() => { document.getElementById("login-message").textContent = "Server error"; });
    });
  }

  // Logout (top bar)
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", () => { localStorage.clear(); window.location = "login.html"; });

  // --- Dashboard Greeting with time-aware message ---
  const greeting = document.getElementById("greeting");
  if (greeting) {
    requireAuth();
    const name = localStorage.getItem("name") || "User";
    const now = new Date();
    const hour = now.getHours();
    let greetText = "Good Morning";
    if (hour >= 12 && hour < 17) greetText = "Good Afternoon";
    else if (hour >= 17 && hour < 21) greetText = "Good Evening";
    else if (hour >= 21 || hour < 5) greetText = "Good Night";
    greeting.innerHTML = `${greetText}, ${name}! <span id="greet-emoji">☀️</span>`;
  }

  // Fetch and Show Budget, Expenses, and Balance
  const username = localStorage.getItem("username");
  if (username && document.getElementById("total-balance")) {
    fetch(`/api/users/${username}/budget-status`, {
      headers: { "Authorization": "Bearer " + getToken() }
    })
    .then(res => res.json())
    .then(data => {
      const budget = data.monthlyBudget || 0;
      const expenses = data.totalThisMonth || 0;
      const left = Math.max(budget - expenses, 0);
      const percent = budget > 0 ? Math.round((expenses / budget) * 100) : 0;
      document.getElementById("total-balance").textContent = `₹${left}`;
      document.getElementById("total-expenses").textContent = `₹${expenses}`;
      document.getElementById("budget-status").textContent = `₹${left} Left`;
      document.getElementById("budget-percent").textContent = `${percent}%`;
      document.getElementById("budget-bar").style.width = `${percent}%`;
    });
  }

  // Fetch and Show Expenses (with filter/search)
  function fetchAndRenderExpenses() {
    if (document.getElementById("expense-list")) {
      requireAuth();
      const username = localStorage.getItem("username");
      fetch(`/api/expenses/user/${username}`, {
        headers: { "Authorization": "Bearer " + getToken() }
      })
      .then(res => res.json())
      .then(data => {
        allExpenses = data;
        renderExpenses(data);
        renderChart(chartType, chartPeriod, allExpenses); // update chart with real data
      });
    }
  }
  fetchAndRenderExpenses();

  // Add Expense
  const expenseForm = document.getElementById("expense-form");
  if (expenseForm) {
    requireAuth();
    expenseForm.addEventListener("submit", function(e) {
      e.preventDefault();
      const desc = document.getElementById("desc").value;
      const category = document.getElementById("category").value;
      const date = document.getElementById("date").value;
      const amount = document.getElementById("amount").value;
      document.getElementById("expense-message").textContent = "Submitting...";
      const editExpense = localStorage.getItem("editExpense");
      let url = "/api/expenses";
      let method = "POST";
      if (editExpense) {
        const exp = JSON.parse(editExpense);
        url = `/api/expenses/${exp.id}`;
        method = "PUT";
      }
      fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + getToken() },
        body: JSON.stringify({
          description: desc,
          category: category,
          date: date,
          amount: parseFloat(amount)
        })
      })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error("Failed to save expense");
      })
      .then(data => {
        document.getElementById("expense-message").textContent = editExpense ? "Expense updated!" : "Expense added!";
        localStorage.removeItem("editExpense");
        setTimeout(() => window.location = "index.html", 1000);
      })
      .catch(err => {
        document.getElementById("expense-message").textContent = "Error: " + err.message;
      });
    });
    const cancelBtn = document.getElementById("cancel-expense");
    if (cancelBtn) {
      cancelBtn.onclick = function() {
        localStorage.removeItem("editExpense");
        window.location = "index.html";
      };
    }
    const editExpense = localStorage.getItem("editExpense");
    if (editExpense) {
      const exp = JSON.parse(editExpense);
      document.getElementById("desc").value = exp.description;
      document.getElementById("category").value = exp.category;
      document.getElementById("date").value = exp.date;
      document.getElementById("amount").value = exp.amount;
      const addBtn = document.querySelector("#expense-form button[type='submit']");
      if (addBtn) addBtn.textContent = "Update";
    }
  }

  // Render Expenses in Table (with Edit/Delete)
  function renderExpenses(expenses) {
    const tbody = document.getElementById("expense-list");
    if (!tbody) return;
    tbody.innerHTML = "";
    expenses.forEach(exp => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${exp.date}</td>
        <td>${exp.description}</td>
        <td>${exp.category}</td>
        <td>₹${exp.amount}</td>
        <td>
          <button class="btn-action btn-edit" data-id="${exp.id}">Edit</button>
          <button class="btn-action btn-delete" data-id="${exp.id}">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    document.querySelectorAll(".btn-delete").forEach(btn => {
      btn.onclick = function() {
        const id = btn.getAttribute("data-id");
        if (confirm("Are you sure you want to delete this expense?")) {
          fetch(`/api/expenses/${id}`, {
            method: "DELETE",
            headers: { "Authorization": "Bearer " + getToken() }
          })
          .then(res => {
            if (res.ok) window.location.reload();
            else alert("Failed to delete expense.");
          });
        }
      };
    });
    document.querySelectorAll(".btn-edit").forEach(btn => {
      btn.onclick = function() {
        const id = btn.getAttribute("data-id");
        const expObj = allExpenses.find(e => e.id == id);
        if (expObj) {
          localStorage.setItem("editExpense", JSON.stringify(expObj));
          window.location = "add-expense.html";
        }
      };
    });
  }

  // Expense Search and Filter (single date)
  const searchInput = document.getElementById("search-expense");
  const filterCategory = document.getElementById("filter-category");
  const filterDate = document.getElementById("filter-date");
  function filterExpenses() {
    let filtered = allExpenses;
    if (searchInput && searchInput.value.trim() !== "") {
      const q = searchInput.value.trim().toLowerCase();
      filtered = filtered.filter(exp =>
        exp.description.toLowerCase().includes(q) ||
        exp.category.toLowerCase().includes(q)
      );
    }
    if (filterCategory && filterCategory.value) {
      filtered = filtered.filter(exp => exp.category === filterCategory.value);
    }
    if (filterDate && filterDate.value) {
      filtered = filtered.filter(exp => exp.date === filterDate.value);
    }
    renderExpenses(filtered);
    renderChart(chartType, chartPeriod, filtered); // update chart with filtered data
  }
  if (searchInput) searchInput.oninput = filterExpenses;
  if (filterCategory) filterCategory.onchange = filterExpenses;
  if (filterDate) filterDate.onchange = filterExpenses;

  // Password Show/Hide
  const toggle = document.getElementById("toggle-password");
  const password = document.getElementById("password");
  if (toggle && password) {
    toggle.addEventListener("click", () => {
      password.type = password.type === "password" ? "text" : "password";
    });
  }
});