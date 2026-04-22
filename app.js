// Sunshine Finance Application

// State
let expenses = [];
let investments = [];
let transactions = [];
let holdings = [];
let currentView = 'dashboard';
let searchQuery = '';
let itemToDelete = null;
let deleteType = '';

// Sample Data
const sampleExpenses = [
  { id: 'e1', date: '2026-02-25', amount: 15.50, description: 'Lunch with client', category: 'Food' },
  { id: 'e2', date: '2026-02-24', amount: 80.00, description: 'Train ticket', category: 'Transport' },
  { id: 'e3', date: '2026-02-23', amount: 250.00, description: 'Web hosting', category: 'Business' },
];

const sampleInvestments = [
  { id: 'i1', name: 'Apple Inc.', type: 'Stock', quantity: 10, purchasePrice: 150, currentValue: 175 },
  { id: 'i2', name: 'Vanguard S&P 500 ETF', type: 'ETF', quantity: 20, purchasePrice: 350, currentValue: 400 },
  { id: 'i3', name: 'Bitcoin', type: 'Cryptocurrency', quantity: 0.1, purchasePrice: 50000, currentValue: 60000 },
];

const sampleTransactions = [
  { id: 't1', date: '2026-02-01', type: 'income', amount: 5000, category: 'Salary', description: 'Monthly salary' },
  { id: 't2', date: '2026-02-05', type: 'expense', amount: 1500, category: 'Rent', description: 'Monthly rent' },
  { id: 't3', date: '2026-02-20', type: 'income', amount: 850, category: 'Freelance', description: 'Project B payment' }
];

// DOM Elements
const elements = {
  // Views
  dashboardView: document.getElementById('dashboardView'),
  expensesView: document.getElementById('expensesView'),
  investmentsView: document.getElementById('investmentsView'),
  transactionsView: document.getElementById('transactionsView'),
  
  // Navigation
  navItems: document.querySelectorAll('.nav-item'),
  sidebar: document.getElementById('sidebar'),
  sidebarToggle: document.getElementById('sidebarToggle'),
  menuToggle: document.getElementById('menuToggle'),
  
  // Search
  searchInput: document.getElementById('searchInput'),
  
  // Theme
  themeToggle: document.getElementById('themeToggle'),
  
  // Dashboard Stats
  statSpending: document.getElementById('statSpending'),
  statInvestments: document.getElementById('statInvestments'),
  statNetWorth: document.getElementById('statNetWorth'),
  statSavingsRate: document.getElementById('statSavingsRate'),
  
  // Activity
  activityList: document.getElementById('activityList'),

  // Expenses
  addExpenseBtn: document.getElementById('addExpenseBtn'),
  expensesTableBody: document.getElementById('expensesTableBody'),
  expenseModalOverlay: document.getElementById('expenseModalOverlay'),
  expenseModalClose: document.getElementById('expenseModalClose'),
  expenseForm: document.getElementById('expenseForm'),
  cancelExpenseBtn: document.getElementById('cancelExpenseBtn'),

  // Investments
  addInvestmentBtn: document.getElementById('addInvestmentBtn'),
  investmentsTableBody: document.getElementById('investmentsTableBody'),
  investmentModalOverlay: document.getElementById('investmentModalOverlay'),
  investmentModalClose: document.getElementById('investmentModalClose'),
  investmentForm: document.getElementById('investmentForm'),
  cancelInvestmentBtn: document.getElementById('cancelInvestmentBtn'),
  
  // Transactions
  addTransactionBtn: document.getElementById('addTransactionBtn'),
  transactionsTableBody: document.getElementById('transactionsTableBody'),
  transactionModalOverlay: document.getElementById('transactionModalOverlay'),
  transactionModalClose: document.getElementById('transactionModalClose'),
  transactionForm: document.getElementById('transactionForm'),
  cancelTransactionBtn: document.getElementById('cancelTransactionBtn'),
  financeRange: document.getElementById('financeRange'),

  // Portfolio (Holdings)
  addHoldingBtn: document.getElementById('addHoldingBtn'),
  portfolioTableBody: document.getElementById('portfolioTableBody'),
  portfolioEmpty: document.getElementById('portfolioEmpty'),
  holdingModalOverlay: document.getElementById('holdingModalOverlay'),
  holdingModalClose: document.getElementById('holdingModalClose'),
  holdingForm: document.getElementById('holdingForm'),
  cancelHoldingBtn: document.getElementById('cancelHoldingBtn'),
  pfMarketValue: document.getElementById('pfMarketValue'),
  pfCostBasis: document.getElementById('pfCostBasis'),
  pfGainLoss: document.getElementById('pfGainLoss'),
  pfGainLossPct: document.getElementById('pfGainLossPct'),
  pfCount: document.getElementById('pfCount'),
  statIncome: document.getElementById('statIncome'),
  statExpenses: document.getElementById('statExpenses'),
  statBalance: document.getElementById('statBalance'),

  // Delete Modal
  deleteModalOverlay: document.getElementById('deleteModalOverlay'),
  deleteModalTitle: document.getElementById('deleteModalTitle'),
  cancelDeleteBtn: document.getElementById('cancelDeleteBtn'),
  confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
  
  // Toast
  toast: document.getElementById('toast'),
  toastMessage: document.getElementById('toastMessage'),
};

// Initialize App
async function init() {
  await loadData();
  initLuseData();
  initTheme();
  initEventListeners();
  updateDashboard();
  renderAllViews();
}

async function loadData() {
    // Try loading from Netlify Functions API first
    try {
        const res = await fetch('/api/data');
        if (res.ok) {
            const data = await res.json();
            expenses = data.expenses && data.expenses.length ? data.expenses : [...sampleExpenses];
            investments = data.investments && data.investments.length ? data.investments : [...sampleInvestments];
            transactions = data.transactions && data.transactions.length ? data.transactions : [...sampleTransactions];
            // Cache locally for offline use
            localStorage.setItem('expenses', JSON.stringify(expenses));
            localStorage.setItem('investments', JSON.stringify(investments));
            localStorage.setItem('transactions', JSON.stringify(transactions));
            console.log('[data] Loaded from API');
            return;
        }
    } catch (err) {
        console.warn('[data] API unavailable, falling back to localStorage', err);
    }

    // Fallback: load from localStorage
    if (localStorage.getItem('transactions')) {
        try {
            const t = JSON.parse(localStorage.getItem('transactions'));
            if (t.length && t[0].customerId !== undefined && !localStorage.getItem('sf_migrated')) {
                localStorage.removeItem('transactions');
                localStorage.setItem('sf_migrated', '1');
            }
        } catch(e) { localStorage.removeItem('transactions'); }
    }
    try {
        expenses = JSON.parse(localStorage.getItem('expenses')) || [...sampleExpenses];
        investments = JSON.parse(localStorage.getItem('investments')) || [...sampleInvestments];
        transactions = JSON.parse(localStorage.getItem('transactions')) || [...sampleTransactions];
        holdings = JSON.parse(localStorage.getItem('holdings')) || [];
        console.log('[data] Loaded from localStorage');
    } catch (err) {
        console.error('Error loading data from localStorage', err);
        expenses = [...sampleExpenses];
        investments = [...sampleInvestments];
        transactions = [...sampleTransactions];
    }
}

function saveData() {
    // Save to localStorage immediately (cache / offline)
    try {
        localStorage.setItem('expenses', JSON.stringify(expenses));
        localStorage.setItem('investments', JSON.stringify(investments));
        localStorage.setItem('transactions', JSON.stringify(transactions));
        localStorage.setItem('holdings', JSON.stringify(holdings));
    } catch (err) {
        console.error('Error saving data to localStorage', err);
    }

    // Sync to Netlify Functions API (fire-and-forget)
    fetch('/api/data', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expenses, investments, transactions }),
    }).then(res => {
        if (!res.ok) console.warn('[data] API sync returned', res.status);
    }).catch(err => {
        console.warn('[data] API sync failed (offline?)', err);
    });
}

function renderAllViews() {
    renderExpenses();
    renderInvestments();
    renderTransactions();
    renderLuseStocks();
    renderBonds();
    renderPortfolio();
}

// Theme Management
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  const theme = savedTheme || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);

  // Re-render LUSE visuals with new theme colors
  if (currentView === 'luseStocks') {
    setTimeout(() => {
      renderLuseChart();
      luseStocks.forEach(stock => drawSparkline(stock.ticker));
    }, 100);
  }
}

// Event Listeners
function initEventListeners() {
  // Navigation
  elements.navItems.forEach(item => {
    item.addEventListener('click', handleNavClick);
  });
  
  // Sidebar toggle
  elements.sidebarToggle?.addEventListener('click', () => {
    elements.sidebar.classList.toggle('open');
  });
  
  elements.menuToggle?.addEventListener('click', () => {
    elements.sidebar.classList.toggle('open');
  });
  
  // Theme toggle
  elements.themeToggle.addEventListener('click', toggleTheme);
  
  // Search
  elements.searchInput.addEventListener('input', handleSearch);
  
  // Expense Actions
  elements.addExpenseBtn?.addEventListener('click', openAddExpenseModal);
  elements.expenseModalClose?.addEventListener('click', closeExpenseModal);
  elements.cancelExpenseBtn?.addEventListener('click', closeExpenseModal);
  elements.expenseForm?.addEventListener('submit', handleExpenseFormSubmit);

  // Investment Actions
  elements.addInvestmentBtn?.addEventListener('click', openAddInvestmentModal);
  elements.investmentModalClose?.addEventListener('click', closeInvestmentModal);
  elements.cancelInvestmentBtn?.addEventListener('click', closeInvestmentModal);
  elements.investmentForm?.addEventListener('submit', handleInvestmentFormSubmit);

  // Transaction Actions
  elements.addTransactionBtn?.addEventListener('click', openAddTransactionModal);
  elements.transactionModalClose?.addEventListener('click', closeTransactionModal);
  elements.cancelTransactionBtn?.addEventListener('click', closeTransactionModal);
  elements.transactionForm?.addEventListener('submit', handleTransactionFormSubmit);
  elements.financeRange?.addEventListener('change', renderTransactions);

  // Portfolio / Holdings
  elements.addHoldingBtn?.addEventListener('click', openAddHoldingModal);
  elements.holdingModalClose?.addEventListener('click', closeHoldingModal);
  elements.cancelHoldingBtn?.addEventListener('click', closeHoldingModal);
  elements.holdingForm?.addEventListener('submit', handleHoldingFormSubmit);
  elements.holdingModalOverlay?.addEventListener('click', (e) => {
    if (e.target === elements.holdingModalOverlay) closeHoldingModal();
  });
  
  // Delete modal
  elements.cancelDeleteBtn.addEventListener('click', closeDeleteModal);
  elements.confirmDeleteBtn.addEventListener('click', confirmDelete);
  
  // Close modals on overlay click
  elements.expenseModalOverlay?.addEventListener('click', (e) => {
    if (e.target === elements.expenseModalOverlay) closeExpenseModal();
  });
  elements.investmentModalOverlay?.addEventListener('click', (e) => {
    if (e.target === elements.investmentModalOverlay) closeInvestmentModal();
  });
  elements.transactionModalOverlay?.addEventListener('click', (e) => {
    if (e.target === elements.transactionModalOverlay) closeTransactionModal();
  });
  elements.deleteModalOverlay.addEventListener('click', (e) => {
    if (e.target === elements.deleteModalOverlay) closeDeleteModal();
  });

  // Close sidebar on mobile when clicking outside
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && 
        !elements.sidebar.contains(e.target) && 
        !elements.menuToggle.contains(e.target)) {
      elements.sidebar.classList.remove('open');
    }
  });

  // LUSE period buttons
  document.querySelectorAll('.luse-period-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.luse-period-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      renderLuseChart(e.currentTarget.dataset.period);
    });
  });

  // LASI banner click - reset to index chart
  document.getElementById('luseBanner')?.addEventListener('click', () => {
    resetLuseChart();
  });
}

// Navigation
function handleNavClick(e) {
  e.preventDefault();
  
  const view = e.currentTarget.dataset.view;
  if (!view) return;
  
  currentView = view;

  // Update active nav item
  elements.navItems.forEach(item => item.classList.remove('active'));
  e.currentTarget.classList.add('active');
  
  // Show corresponding view
  ['dashboardView', 'expensesView', 'investmentsView', 'transactionsView', 'luseStocksView', 'bondsView', 'portfolioView'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });

  const activeView = document.getElementById(`${view}View`);
  if (activeView) {
    activeView.classList.remove('hidden');
  }

  if (view === 'dashboard') {
    updateDashboard();
  }
  if (view === 'luseStocks') {
    setTimeout(() => {
      renderLuseChart();
      luseStocks.forEach(stock => drawSparkline(stock.ticker));
    }, 100);
  }
  if (view === 'portfolio') {
    renderPortfolio();
  }
}

// Search
function handleSearch(e) {
  searchQuery = e.target.value.toLowerCase();
  switch(currentView) {
      case 'expenses':
          renderExpenses();
          break;
      case 'investments':
          renderInvestments();
          break;
      case 'transactions':
          renderTransactions();
          break;
  }
}

// Dashboard
function updateDashboard() {
  const totalExpenses = expenses.reduce((sum, ex) => sum + ex.amount, 0);
  const totalInvestments = investments.reduce((sum, inv) => sum + (inv.currentValue * inv.quantity), 0);
  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const netWorth = income - totalExpenses + totalInvestments;
  const savingsRate = income > 0 ? Math.round(((income - totalExpenses) / income) * 100) : 0;

  elements.statSpending.textContent = formatCurrency(totalExpenses);
  elements.statInvestments.textContent = formatCurrency(totalInvestments);
  elements.statNetWorth.textContent = formatCurrency(netWorth);
  elements.statSavingsRate.textContent = `${savingsRate}%`;
  
  renderRecentActivity();
}

function renderRecentActivity() {
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);
  
  elements.activityList.innerHTML = recentTransactions.map(tx => `
    <div class="activity-item">
      <div class="activity-avatar ${tx.type}">
        ${tx.type === 'income' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>'}
      </div>
      <div class="activity-content">
        <div class="activity-text">
          <span>${escapeHtml(tx.description)}</span>
        </div>
        <div class="activity-time">${formatRelativeTime(tx.date)}</div>
      </div>
      <div class="activity-amount ${tx.type}">${formatCurrency(tx.amount)}</div>
    </div>
  `).join('');
}

// Render Expenses
function renderExpenses() {
  let filtered = expenses.filter(ex => ex.description.toLowerCase().includes(searchQuery) || ex.category.toLowerCase().includes(searchQuery));
  elements.expensesTableBody.innerHTML = filtered.map(expense => `
    <tr>
      <td>${formatDate(expense.date)}</td>
      <td>${escapeHtml(expense.description)}</td>
      <td>${escapeHtml(expense.category)}</td>
      <td>${formatCurrency(expense.amount)}</td>
      <td>
        <div class="customer-actions" style="margin-top: 0;">
          <button class="btn btn-icon" onclick="openEditExpenseModal('${expense.id}')" title="Edit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn btn-icon" onclick="openDeleteModal('${expense.id}', 'expense')" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Render Investments
function renderInvestments() {
    let filtered = investments.filter(inv => inv.name.toLowerCase().includes(searchQuery) || inv.type.toLowerCase().includes(searchQuery));
    elements.investmentsTableBody.innerHTML = filtered.map(inv => `
    <tr>
      <td>${escapeHtml(inv.name)}</td>
      <td>${escapeHtml(inv.type)}</td>
      <td>${inv.quantity}</td>
      <td>${formatCurrency(inv.purchasePrice)}</td>
      <td>${formatCurrency(inv.currentValue)}</td>
      <td>
        <div class="customer-actions" style="margin-top: 0;">
          <button class="btn btn-icon" onclick="openEditInvestmentModal('${inv.id}')" title="Edit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn btn-icon" onclick="openDeleteModal('${inv.id}', 'investment')" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Render Transactions
function renderTransactions() {
    const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    let filtered = sorted.filter(t => t.description.toLowerCase().includes(searchQuery) || t.category.toLowerCase().includes(searchQuery));
    elements.transactionsTableBody.innerHTML = filtered.map(tx => `
    <tr>
      <td>${formatDate(tx.date)}</td>
      <td>${escapeHtml(tx.description)}</td>
      <td><span class="customer-status ${tx.type}">${tx.type}</span></td>
      <td>${escapeHtml(tx.category)}</td>
      <td>${formatCurrency(tx.amount)}</td>
      <td>
        <div class="customer-actions" style="margin-top: 0;">
          <button class="btn btn-icon" onclick="openEditTransactionModal('${tx.id}')" title="Edit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn btn-icon" onclick="openDeleteModal('${tx.id}', 'transaction')" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  renderFinanceSummary();
}

function renderFinanceSummary() {
    const income = transactions.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
    const expenseTotal = transactions.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
    const balance = income - expenseTotal;
  
    if (elements.statIncome) elements.statIncome.textContent = formatCurrency(income);
    if (elements.statExpenses) elements.statExpenses.textContent = formatCurrency(expenseTotal);
    if (elements.statBalance) elements.statBalance.textContent = formatCurrency(balance);
}

// Expense Modal
function openAddExpenseModal() {
  elements.expenseForm.reset();
  document.getElementById('expenseId').value = '';
  elements.expenseModalOverlay.classList.remove('hidden');
}

function openEditExpenseModal(id) {
  const expense = expenses.find(ex => ex.id === id);
  if (!expense) return;
  document.getElementById('expenseId').value = expense.id;
  document.getElementById('exDate').value = expense.date;
  document.getElementById('exAmount').value = expense.amount;
  document.getElementById('exDescription').value = expense.description;
  document.getElementById('exCategory').value = expense.category;
  elements.expenseModalOverlay.classList.remove('hidden');
}

function closeExpenseModal() {
  elements.expenseModalOverlay.classList.add('hidden');
}

function handleExpenseFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('expenseId').value;
  const expenseData = {
    date: document.getElementById('exDate').value,
    amount: parseFloat(document.getElementById('exAmount').value),
    description: document.getElementById('exDescription').value.trim(),
    category: document.getElementById('exCategory').value.trim(),
  };

  if (id) {
    const index = expenses.findIndex(ex => ex.id === id);
    expenses[index] = { ...expenses[index], ...expenseData };
    showToast('Expense updated');
  } else {
    expenseData.id = generateId();
    expenses.push(expenseData);
    showToast('Expense added');
  }
  
  saveData();
  closeExpenseModal();
  renderExpenses();
  updateDashboard();
}

// Investment Modal
function openAddInvestmentModal() {
    elements.investmentForm.reset();
    document.getElementById('investmentId').value = '';
    elements.investmentModalOverlay.classList.remove('hidden');
}

function openEditInvestmentModal(id) {
    const investment = investments.find(inv => inv.id === id);
    if (!investment) return;
    document.getElementById('investmentId').value = investment.id;
    document.getElementById('invName').value = investment.name;
    document.getElementById('invType').value = investment.type;
    document.getElementById('invQuantity').value = investment.quantity;
    document.getElementById('invPurchasePrice').value = investment.purchasePrice;
    document.getElementById('invCurrentValue').value = investment.currentValue;
    elements.investmentModalOverlay.classList.remove('hidden');
}

function closeInvestmentModal() {
    elements.investmentModalOverlay.classList.add('hidden');
}

function handleInvestmentFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('investmentId').value;
    const investmentData = {
        name: document.getElementById('invName').value.trim(),
        type: document.getElementById('invType').value.trim(),
        quantity: parseFloat(document.getElementById('invQuantity').value),
        purchasePrice: parseFloat(document.getElementById('invPurchasePrice').value),
        currentValue: parseFloat(document.getElementById('invCurrentValue').value),
    };

    if (id) {
        const index = investments.findIndex(inv => inv.id === id);
        investments[index] = { ...investments[index], ...investmentData };
        showToast('Investment updated');
    } else {
        investmentData.id = generateId();
        investments.push(investmentData);
        showToast('Investment added');
    }

    saveData();
    closeInvestmentModal();
    renderInvestments();
    updateDashboard();
}

// Transaction Modal
function openAddTransactionModal() {
    elements.transactionForm.reset();
    document.getElementById('transactionId').value = '';
    elements.transactionModalOverlay.classList.remove('hidden');
}

function openEditTransactionModal(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;
    document.getElementById('transactionId').value = transaction.id;
    document.getElementById('tdate').value = transaction.date;
    document.getElementById('ttype').value = transaction.type;
    document.getElementById('tamount').value = transaction.amount;
    document.getElementById('tcategory').value = transaction.category;
    document.getElementById('tdesc').value = transaction.description;
    elements.transactionModalOverlay.classList.remove('hidden');
}

function closeTransactionModal() {
    elements.transactionModalOverlay.classList.add('hidden');
}

function handleTransactionFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('transactionId').value;
    const transactionData = {
        date: document.getElementById('tdate').value,
        type: document.getElementById('ttype').value,
        amount: parseFloat(document.getElementById('tamount').value),
        category: document.getElementById('tcategory').value.trim(),
        description: document.getElementById('tdesc').value.trim(),
    };

    if (id) {
        const index = transactions.findIndex(t => t.id === id);
        transactions[index] = { ...transactions[index], ...transactionData };
        showToast('Transaction updated');
    } else {
        transactionData.id = generateId();
        transactions.push(transactionData);
        showToast('Transaction added');
    }

    saveData();
    closeTransactionModal();
    renderTransactions();
    updateDashboard();
}

// Delete Functions
function openDeleteModal(id, type) {
  itemToDelete = id;
  deleteType = type;
  elements.deleteModalTitle.textContent = `Delete ${type}`;
  elements.deleteModalOverlay.classList.remove('hidden');
}

function closeDeleteModal() {
  elements.deleteModalOverlay.classList.add('hidden');
  itemToDelete = null;
  deleteType = '';
}

function confirmDelete() {
  if (!itemToDelete || !deleteType) return;
  
  switch(deleteType) {
      case 'expense':
          expenses = expenses.filter(ex => ex.id !== itemToDelete);
          renderExpenses();
          break;
      case 'investment':
          investments = investments.filter(inv => inv.id !== itemToDelete);
          renderInvestments();
          break;
      case 'transaction':
          transactions = transactions.filter(t => t.id !== itemToDelete);
          renderTransactions();
          break;
      case 'holding':
          holdings = holdings.filter(h => h.id !== itemToDelete);
          renderPortfolio();
          break;
  }

  saveData();
  showToast(`${deleteType.charAt(0).toUpperCase() + deleteType.slice(1)} deleted`);
  
  closeDeleteModal();
  updateDashboard();
}

// Utility Functions
function getInitials(name) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(dateString);
}

function escapeHtml(text) {
    if (text === null || text === undefined) {
        return '';
    }
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function showToast(message, type = 'success') {
  elements.toastMessage.textContent = message;
  elements.toast.classList.remove('hidden', 'error');
  
  if (type === 'error') {
    elements.toast.classList.add('error');
  }
  
  setTimeout(() => {
    elements.toast.classList.add('hidden');
  }, 3000);
}

// ==========================================
// LUSE STOCKS & CORPORATE BONDS
// ==========================================

// CORS proxy list (try in order; fall back to cached/default data)
const CORS_PROXIES = [
  (url) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
  (url) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
  (url) => `https://corsproxy.org/?${encodeURIComponent(url)}`,
];

// Local proxy endpoints (served by server.js)
const LOCAL_PROXY = {
  market: '/api/luse/market-data',
  bonds:  '/api/luse/bonds',
};

const LUSE_MARKET_URL = 'https://www.luse.co.zm/trading/market-data/';
const LUSE_BONDS_URL  = 'https://www.luse.co.zm/listed-debt-instruments/';

// Company name lookup (tickers from LUSE don't include full names)
const LUSE_COMPANY_NAMES = {
  AECI: 'AECI Mining Explosives Plc', ATEL: 'Airtel Networks Zambia Plc',
  BATA: 'Bata Zambia Plc', BATZ: 'British American Tobacco Zambia Plc',
  CECZ: 'Copperbelt Energy Corporation Plc', CEC: 'Copperbelt Energy Corporation Plc',
  CHIL: 'Chilanga Cement Plc', CCAF: 'CEC Africa Investments Ltd',
  DCZM: 'DotCom Zambia Plc', FARM: 'Farm Feeds Plc',
  MAFS: 'Madison Financial Services Plc', MAPS: 'Madison Financial Services Plc',
  NATB: 'National Breweries Plc', PUMA: 'Puma Energy Zambia Plc',
  SCBL: 'Standard Chartered Bank Zambia Plc', SHOP: 'Shoprite Holdings Plc',
  ZABR: 'Zambia Breweries Plc', ZCCM: 'ZCCM-IH Plc',
  ZFCO: 'ZAFFICO Plc', ZMBF: 'Zambeef Products Plc',
  ZMFA: 'Metal Fabricators of Zambia Plc', ZMRE: 'Zambia Reinsurance Plc',
  ZNCO: 'Zanaco Plc', ZSUG: 'Zambia Sugar Plc',
  REIZ: 'Real Estate Investments Zambia Plc', REIZUSD: 'REIZ (USD)',
  KLRE: 'Korera Growth Real Estate Investment Trust',
};

const LUSE_SECTORS = {
  AECI: 'Mining', ATEL: 'Telecom', BATA: 'Consumer', BATZ: 'Consumer',
  CECZ: 'Energy', CEC: 'Energy', CHIL: 'Industrial', CCAF: 'Energy',
  DCZM: 'Technology', FARM: 'Agriculture', MAFS: 'Financial', MAPS: 'Financial',
  NATB: 'Consumer', PUMA: 'Energy', SCBL: 'Financial', SHOP: 'Retail',
  ZABR: 'Consumer', ZCCM: 'Mining', ZFCO: 'Agriculture', ZMBF: 'Agriculture',
  ZMFA: 'Industrial', ZMRE: 'Financial', ZNCO: 'Financial', ZSUG: 'Agriculture',
  REIZ: 'Real Estate', REIZUSD: 'Real Estate',
  KLRE: 'Real Estate',
};

// Default data (fallback if fetch fails)
const DEFAULT_LUSE_STOCKS = [
  { ticker: 'AECI', name: 'AECI Mining Explosives Plc', price: 129.67, change: 0, trades: 12, volume: 122, value: 15819.74, sector: 'Mining' },
  { ticker: 'ATEL', name: 'Airtel Networks Zambia Plc', price: 141.79, change: 2.49, trades: 5, volume: 1214, value: 172054.36, sector: 'Telecom' },
  { ticker: 'BATA', name: 'Bata Zambia Plc', price: 8.50, change: 0, trades: 1, volume: 10, value: 85.00, sector: 'Consumer' },
  { ticker: 'BATZ', name: 'British American Tobacco Zambia Plc', price: 14.25, change: 0, trades: 26, volume: 672, value: 9572.00, sector: 'Consumer' },
  { ticker: 'CECZ', name: 'Copperbelt Energy Corporation Plc', price: 18.35, change: -0.01, trades: 124, volume: 14422, value: 264713.00, sector: 'Energy' },
  { ticker: 'CHIL', name: 'Chilanga Cement Plc', price: 80.00, change: 0, trades: 23, volume: 941, value: 75279.10, sector: 'Industrial' },
  { ticker: 'DCZM', name: 'DotCom Zambia Plc', price: 22.00, change: 0, trades: 18, volume: 241, value: 5228.79, sector: 'Technology' },
  { ticker: 'FARM', name: 'Farm Feeds Plc', price: 5.80, change: 0, trades: 1, volume: 20, value: 130.00, sector: 'Agriculture' },
  { ticker: 'MAFS', name: 'Madison Financial Services Plc', price: 1.81, change: 0, trades: 2, volume: 20, value: 36.20, sector: 'Financial' },
  { ticker: 'NATB', name: 'National Breweries Plc', price: 2.87, change: 0, trades: 10, volume: 200, value: 574.00, sector: 'Consumer' },
  { ticker: 'PUMA', name: 'Puma Energy Zambia Plc', price: 2.64, change: 0, trades: 25, volume: 2145, value: 5670.23, sector: 'Energy' },
  { ticker: 'SCBL', name: 'Standard Chartered Bank Zambia Plc', price: 1.58, change: 0, trades: 47, volume: 6614, value: 10450.12, sector: 'Financial' },
  { ticker: 'SHOP', name: 'Shoprite Holdings Plc', price: 350.00, change: 0, trades: 0, volume: 0, value: 0, sector: 'Retail' },
  { ticker: 'ZABR', name: 'Zambia Breweries Plc', price: 6.78, change: 0, trades: 2, volume: 22, value: 148.94, sector: 'Consumer' },
  { ticker: 'ZCCM', name: 'ZCCM-IH Plc', price: 170.00, change: 0, trades: 1, volume: 3, value: 600.00, sector: 'Mining' },
  { ticker: 'ZFCO', name: 'ZAFFICO Plc', price: 4.60, change: 0, trades: 3, volume: 30, value: 146.00, sector: 'Agriculture' },
  { ticker: 'ZMBF', name: 'Zambeef Products Plc', price: 2.13, change: 0, trades: 77, volume: 257478, value: 549329.69, sector: 'Agriculture' },
  { ticker: 'ZMFA', name: 'Metal Fabricators of Zambia Plc', price: 58.95, change: -0.05, trades: 19, volume: 355, value: 20928.65, sector: 'Industrial' },
  { ticker: 'ZMRE', name: 'Zambia Reinsurance Plc', price: 2.73, change: 0, trades: 27, volume: 122500, value: 334425.00, sector: 'Financial' },
  { ticker: 'ZNCO', name: 'Zanaco Plc', price: 9.89, change: -0.02, trades: 115, volume: 8422, value: 83298.41, sector: 'Financial' },
  { ticker: 'ZSUG', name: 'Zambia Sugar Plc', price: 75.00, change: 0, trades: 14, volume: 154, value: 11562.60, sector: 'Agriculture' },
  { ticker: 'REIZ', name: 'Real Estate Investments Zambia Plc', price: 0.08, change: 0, trades: 1, volume: 60000, value: 4800.00, sector: 'Real Estate', currency: 'USD' },
];

const DEFAULT_LUSE_BONDS = [
  {
    name: 'Real Estate Investments Zambia',
    issuer: 'Real Estate Investments Zambia',
    amount: 4190537, currency: 'USD',
    couponRate: '5.5%',
    isin: 'ZM2000000181',
    tenor: '5 Years',
    issueDate: '26-11-2022',
    maturityDate: '26-11-2027',
    status: 'Running'
  },
  {
    name: 'IZWE-MTN 22A',
    issuer: 'IZWE',
    amount: 69141000, currency: 'ZMW',
    couponRate: '23.50%',
    isin: 'ZM2000001163',
    tenor: '3 Years',
    issueDate: '27-07-2024',
    maturityDate: '31-07-2027',
    status: 'Running'
  },
  {
    name: 'Bayport Financial Services 01-2023 MTNP',
    issuer: 'Bayport Financial Services',
    amount: 50047000, currency: 'ZMW',
    couponRate: '364TB + 500 Basis Points per Annum',
    isin: 'ZM2000001072',
    tenor: '3 Years',
    issueDate: '31/05/2023',
    maturityDate: '31/05/2026',
    status: 'Running'
  },
  {
    name: 'Bayport Financial Services 02-2023 MTNP',
    issuer: 'Bayport Financial Services',
    amount: 58535000, currency: 'ZMW',
    couponRate: '364TB + 575 Basis Points per Annum',
    isin: 'ZM2000001080',
    tenor: '5 Years',
    issueDate: '31/05/2023',
    maturityDate: '31/05/2028',
    status: 'Running'
  },
  {
    name: 'Bayport Financial Services 03-2023 MTNP',
    issuer: 'Bayport Financial Services',
    amount: 93700000, currency: 'ZMW',
    couponRate: '364TB + 500 Basis Points per Annum',
    isin: 'ZM2000001098',
    tenor: '3 Years',
    issueDate: '31/05/2023',
    maturityDate: '31/05/2026',
    status: 'Running'
  }
];

// Live data (mutable -- populated by fetch or fallback)
let luseStocks = [...DEFAULT_LUSE_STOCKS];
let luseBonds  = [...DEFAULT_LUSE_BONDS];
let luseIndexData = {
  value: '27,021.57', change: '+39.23', pctChange: '+0.15',
  trades: '608', volume: '419,145', turnover: 'K1.56M', asOf: '13/03/2026'
};
let luseFetching = false;
let bondsFetching = false;
let luseLastFetched = null;
let bondsLastFetched = null;

let luseChart = null;
let luseHistoryData = {};
let selectedLuseStock = null;

// Generate seeded pseudo-random historical prices for charts
function generateLuseHistory(currentPrice, ticker, days) {
  days = days || 180;
  let seed = 0;
  for (let i = 0; i < ticker.length; i++) {
    seed = ((seed << 5) - seed) + ticker.charCodeAt(i);
    seed = seed & seed;
  }
  function seededRandom() {
    seed = (seed * 16807 + 0) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  const prices = [];
  let price = currentPrice;
  const dailyVol = currentPrice * 0.012;

  for (let i = 0; i <= days; i++) {
    const date = new Date(2026, 2, 13); // March 13, 2026 (data date)
    date.setDate(date.getDate() - i);
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    prices.unshift({
      date: date.toISOString().split('T')[0],
      price: parseFloat(Math.max(currentPrice * 0.4, price).toFixed(2))
    });
    price = price + (seededRandom() - 0.48) * dailyVol * 2;
  }
  return prices;
}

function initLuseData() {
  // Restore cached live data if available
  const cachedStocks = localStorage.getItem('luseStocksLive');
  if (cachedStocks) {
    try {
      const parsed = JSON.parse(cachedStocks);
      if (parsed.stocks && parsed.stocks.length) luseStocks = parsed.stocks;
      if (parsed.index) luseIndexData = parsed.index;
      if (parsed.fetchedAt) luseLastFetched = new Date(parsed.fetchedAt);
    } catch(e) {}
  }
  const cachedBonds = localStorage.getItem('luseBondsLive');
  if (cachedBonds) {
    try {
      const parsed = JSON.parse(cachedBonds);
      if (parsed.length) luseBonds = parsed;
    } catch(e) {}
  }

  // History data for charts
  const stored = localStorage.getItem('luseHistory');
  if (stored) {
    try { luseHistoryData = JSON.parse(stored); } catch(e) { luseHistoryData = {}; }
  }
  luseStocks.forEach(stock => {
    if (!luseHistoryData[stock.ticker]) {
      luseHistoryData[stock.ticker] = generateLuseHistory(stock.price, stock.ticker);
    }
  });
  if (!luseHistoryData['LASI']) {
    luseHistoryData['LASI'] = generateLuseHistory(27021.57, 'LASI');
  }
  try { localStorage.setItem('luseHistory', JSON.stringify(luseHistoryData)); } catch(e) {}

  // Auto-fetch on startup (silent) — sequential to avoid overwhelming Puppeteer
  fetchLuseData(true).then(() => fetchBondsData(true));
}

// ---- CORS Proxy Fetch ----
// Tries local proxy first (server.js), then CORS proxies as fallback
async function fetchWithProxy(url, localEndpoint) {
  // 1) Try local proxy server first (most reliable)
  if (localEndpoint) {
    try {
      const resp = await fetch(localEndpoint, { signal: AbortSignal.timeout(30000) });
      if (resp.ok) {
        const text = await resp.text();
        // Local proxy (server.js) already validates content via Puppeteer,
        // so just check length and presence of a table tag.
        // Note: rendered HTML may still contain Cloudflare scripts alongside
        // real content, so do NOT reject based on 'challenge-platform' here.
        if (text.length > 1000 && text.includes('<table')) {
          console.log('[fetch] Local proxy succeeded');
          return text;
        } else {
          console.warn('[fetch] Local proxy returned unexpected content (length=' + text.length + ')');
        }
      }
    } catch(e) {
      console.warn('[fetch] Local proxy unavailable:', e.message);
    }
  }

  // 2) Try CORS proxies as fallback
  for (const proxyFn of CORS_PROXIES) {
    try {
      const proxyUrl = proxyFn(url);
      const resp = await fetch(proxyUrl, { signal: AbortSignal.timeout(15000) });
      if (!resp.ok) continue;
      const text = await resp.text();
      if (text.length < 500) continue;
      // Reject Cloudflare challenge pages
      if (text.includes('challenge-platform') || text.includes('security verification')) {
        console.warn('[fetch] CORS proxy returned Cloudflare challenge');
        continue;
      }
      console.log('[fetch] CORS proxy succeeded');
      return text;
    } catch(e) {
      console.debug('Proxy failed:', e.message);
      continue;
    }
  }
  throw new Error('All fetch methods failed. Run "node server.js" for best results.');
}

// ---- Parse LUSE Market Data HTML ----
function parseLuseMarketHTML(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // Parse index data from the page
  const indexData = { ...luseIndexData };

  // Try to find the date from meta or text
  const metaDate = doc.querySelector('meta[property="article:modified_time"]');
  if (metaDate) {
    const d = new Date(metaDate.content);
    if (!isNaN(d)) indexData.asOf = d.toLocaleDateString('en-GB');
  }

  // LASI values are in elementor icon-box-title h3 > span elements
  // Structure: "Current Value" heading → h3.elementor-icon-box-title > span with value
  //            "Change" heading → h3 > span with +/-value
  //            "% Change" heading → h3 > span with +/-value
  const iconBoxes = doc.querySelectorAll('.elementor-icon-box-title span');
  const numericSpans = [];
  iconBoxes.forEach(span => {
    const txt = span.textContent.trim();
    if (/^[\+\-]?[\d,]+\.?\d*$/.test(txt)) {
      numericSpans.push(txt);
    }
  });
  // The page outputs LASI values in order: value, change, %change, ...
  if (numericSpans.length >= 3) {
    indexData.value = numericSpans[0];
    indexData.change = numericSpans[1];
    indexData.pctChange = numericSpans[2];
  }

  // Extract trades/volume/turnover from the narrative paragraph
  // e.g. "In 608 trades recorded today 419,145 shares were transacted resulting in a turnover of K1,562,828.63"
  const allText = doc.body?.textContent || '';
  const narrativeMatch = allText.match(/In\s+([\d,]+)\s+trades[\s\S]{0,100}?([\d,]+)\s+shares[\s\S]{0,100}?turnover\s+of\s+K([\d,]+\.?\d*)/);
  if (narrativeMatch) {
    indexData.trades = narrativeMatch[1];
    indexData.volume = narrativeMatch[2];
    const valNum = parseFloat(narrativeMatch[3].replace(/,/g, ''));
    if (valNum >= 1000000) indexData.turnover = 'K' + (valNum / 1000000).toFixed(2) + 'M';
    else if (valNum >= 1000) indexData.turnover = 'K' + (valNum / 1000).toFixed(1) + 'K';
    else indexData.turnover = 'K' + valNum.toFixed(2);
  }

  // Parse stock table — look for the table with "Security" / "Closing Price" headers
  const stocks = [];
  const tables = doc.querySelectorAll('table');

  for (const table of tables) {
    // Identify the stock table by header content
    const headerText = (table.querySelector('thead') || table).textContent || '';
    if (!/Security|Closing\s*Price/i.test(headerText)) continue;

    const rows = table.querySelectorAll('tbody tr');
    for (const row of rows) {
      const cells = row.querySelectorAll('td');
      if (cells.length < 7) continue;

      // Columns: 0=Security, 1=ISIN, 2=Closing Price, 3=Price Change,
      //          4=Trades, 5=Volume, 6=Value, 7-10=Bid/Ask, 11=empty
      const ticker = cells[0]?.textContent?.trim();
      if (!ticker || ticker.length > 10 || /^\s*$/.test(ticker)) continue;
      if (/ticker|symbol|security|name/i.test(ticker)) continue;

      const priceText = cells[2]?.textContent?.replace(/[^\d.\-]/g, '') || '0';
      const price = parseFloat(priceText);
      if (isNaN(price) || (price === 0 && ticker !== 'REIZUSD')) continue;

      // Change column may be '-' (dash) for no change
      const changeText = cells[3]?.textContent?.trim() || '-';
      let changeVal = 0;
      if (changeText !== '-' && changeText !== '') {
        const parsed = parseFloat(changeText.replace(/[^\d.\-]/g, ''));
        if (!isNaN(parsed)) {
          changeVal = changeText.startsWith('-') ? -Math.abs(parsed) : parsed;
        }
      }

      const trades = parseInt(cells[4]?.textContent?.replace(/[^\d]/g, '') || '0', 10) || 0;
      const volume = parseInt(cells[5]?.textContent?.replace(/[^\d]/g, '') || '0', 10) || 0;
      const value = parseFloat(cells[6]?.textContent?.replace(/[^\d.]/g, '') || '0') || 0;

      const displayTicker = ticker === 'REIZUSD' ? 'REIZ' : ticker;
      const isUsd = ticker === 'REIZUSD';

      stocks.push({
        ticker: displayTicker,
        name: LUSE_COMPANY_NAMES[ticker] || LUSE_COMPANY_NAMES[displayTicker] || displayTicker,
        price, change: changeVal, trades, volume, value,
        sector: LUSE_SECTORS[ticker] || LUSE_SECTORS[displayTicker] || 'Other',
        currency: isUsd ? 'USD' : undefined,
      });
    }
    if (stocks.length > 0) break; // Found the right table
  }

  return { stocks, indexData };
}

// ---- Parse LUSE Bonds HTML ----
// Bonds table (tablepress-4) is on the SAME market-data page
// Columns: 0=Name, 1=Value, 2=Interest, 3=ISIN, 4=Tenor, 5=Issue Date, 6=Maturity Date, 7=Status
function parseLuseBondsHTML(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const bonds = [];

  const tables = doc.querySelectorAll('table');
  for (const table of tables) {
    // Identify the bonds table by header or table id
    const headerText = (table.querySelector('thead') || table).textContent || '';
    const tableId = table.id || '';
    if (!/Name.*Value.*Interest|Maturity|tablepress-4/i.test(headerText + ' ' + tableId)) continue;

    const rows = table.querySelectorAll('tbody tr');
    for (const row of rows) {
      const cells = row.querySelectorAll('td');
      if (cells.length < 7) continue;

      const name = cells[0]?.textContent?.trim();
      if (!name || name.length < 3 || /^\s*$/.test(name)) continue;
      if (/^name$/i.test(name)) continue;

      // Value column: "K50,047,000" or "$4,190,537"
      const valueText = cells[1]?.textContent?.trim() || '0';
      const amountStr = valueText.replace(/[^\d.]/g, '') || '0';
      const amount = parseFloat(amountStr) || 0;
      const currency = valueText.includes('$') ? 'USD' : 'ZMW';

      const couponRate = cells[2]?.textContent?.trim() || '';
      const isin = cells[3]?.textContent?.trim().replace(/\s+/g, '') || '';
      const tenorRaw = cells[4]?.textContent?.trim() || '';
      const issueDate = cells[5]?.textContent?.trim() || '';
      const maturityDate = cells[6]?.textContent?.trim() || '';
      const status = cells[7]?.textContent?.trim() || 'Unknown';

      // Infer issuer from name (first part before year/number)
      const issuerMatch = name.match(/^(.+?)\s+\d/);
      const issuer = issuerMatch ? issuerMatch[1].trim() : name;

      bonds.push({
        name, issuer, amount, currency, couponRate, isin,
        tenor: tenorRaw.includes('Year') ? tenorRaw : tenorRaw + ' Years',
        issueDate, maturityDate, status
      });
    }
    if (bonds.length > 0) break;
  }

  return bonds;
}

// ---- Fetch & Update Functions ----
async function fetchLuseData(silent = false) {
  if (luseFetching) return;
  luseFetching = true;
  setLuseLoadingState(true);

  try {
    const html = await fetchWithProxy(LUSE_MARKET_URL, LOCAL_PROXY.market);
    const parsed = parseLuseMarketHTML(html);

    if (parsed.stocks.length > 0) {
      luseStocks = parsed.stocks;
      luseIndexData = parsed.indexData;
      luseLastFetched = new Date();

      // Append today's price to history for each stock
      const today = new Date().toISOString().split('T')[0];
      luseStocks.forEach(stock => {
        if (!luseHistoryData[stock.ticker]) {
          luseHistoryData[stock.ticker] = generateLuseHistory(stock.price, stock.ticker);
        }
        const hist = luseHistoryData[stock.ticker];
        if (hist.length === 0 || hist[hist.length - 1].date !== today) {
          hist.push({ date: today, price: stock.price });
        } else {
          hist[hist.length - 1].price = stock.price;
        }
      });

      // Update LASI history
      const lasiPrice = parseFloat(luseIndexData.value.replace(/,/g, '')) || 27021.57;
      if (!luseHistoryData['LASI']) luseHistoryData['LASI'] = generateLuseHistory(lasiPrice, 'LASI');
      const lasiHist = luseHistoryData['LASI'];
      if (lasiHist.length === 0 || lasiHist[lasiHist.length - 1].date !== today) {
        lasiHist.push({ date: today, price: lasiPrice });
      } else {
        lasiHist[lasiHist.length - 1].price = lasiPrice;
      }

      // Cache
      try {
        localStorage.setItem('luseStocksLive', JSON.stringify({
          stocks: luseStocks, index: luseIndexData, fetchedAt: luseLastFetched.toISOString()
        }));
        localStorage.setItem('luseHistory', JSON.stringify(luseHistoryData));
      } catch(e) {}

      if (!silent) showToast('LUSE data refreshed successfully');
    } else {
      if (!silent) showToast('Could not parse LUSE data — using cached data', 'error');
    }
  } catch(err) {
    console.error('LUSE fetch error:', err);
    if (!silent) showToast('Failed to fetch LUSE data — using cached data', 'error');
  } finally {
    luseFetching = false;
    setLuseLoadingState(false);
    updateLuseBanner();
    renderLuseStocks();
    if (typeof renderPortfolio === 'function') renderPortfolio();
    if (currentView === 'luseStocks') {
      setTimeout(() => {
        renderLuseChart();
        luseStocks.forEach(stock => drawSparkline(stock.ticker));
      }, 100);
    }
  }
}

async function fetchBondsData(silent = false) {
  if (bondsFetching) return;
  bondsFetching = true;
  setBondsLoadingState(true);

  try {
    // Bonds are on the dedicated listed-debt-instruments page
    const html = await fetchWithProxy(LUSE_BONDS_URL, LOCAL_PROXY.bonds);
    const parsed = parseLuseBondsHTML(html);

    if (parsed.length > 0) {
      luseBonds = parsed;
      bondsLastFetched = new Date();
      try {
        localStorage.setItem('luseBondsLive', JSON.stringify(luseBonds));
      } catch(e) {}
      if (!silent) showToast('Bonds data refreshed successfully');
    } else {
      if (!silent) showToast('Could not parse bonds data — using cached data', 'error');
    }
  } catch(err) {
    console.error('Bonds fetch error:', err);
    if (!silent) showToast('Failed to fetch bonds data — using cached data', 'error');
  } finally {
    bondsFetching = false;
    setBondsLoadingState(false);
    renderBonds();
    updateBondsStats();
  }
}

function setLuseLoadingState(loading) {
  const btn = document.getElementById('refreshLuseBtn');
  const spinner = document.getElementById('luseSpinner');
  if (btn) {
    btn.disabled = loading;
    btn.classList.toggle('refreshing', loading);
  }
  if (spinner) spinner.classList.toggle('hidden', !loading);
}

function setBondsLoadingState(loading) {
  const btn = document.getElementById('refreshBondsBtn');
  const spinner = document.getElementById('bondsSpinner');
  if (btn) {
    btn.disabled = loading;
    btn.classList.toggle('refreshing', loading);
  }
  if (spinner) spinner.classList.toggle('hidden', !loading);
}

function updateLuseBanner() {
  const el = (id) => document.getElementById(id);
  el('lasiValue').textContent = luseIndexData.value;

  const changeNum = parseFloat(luseIndexData.change);
  const changeEl = el('lasiChange');
  changeEl.textContent = `${luseIndexData.change} (${luseIndexData.pctChange}%)`;
  changeEl.className = 'luse-index-change ' + (changeNum >= 0 ? 'positive' : 'negative');

  // Update mini stats
  const miniStats = document.querySelectorAll('#luseBanner .luse-mini-stat .value');
  if (miniStats.length >= 4) {
    miniStats[0].textContent = luseIndexData.trades;
    miniStats[1].textContent = luseIndexData.volume;
    miniStats[2].textContent = luseIndexData.turnover;
    miniStats[3].textContent = luseIndexData.asOf;
  }

  // Update last-fetched indicator
  const ts = document.getElementById('luseLastUpdated');
  if (ts && luseLastFetched) {
    ts.textContent = `Updated ${luseLastFetched.toLocaleTimeString()}`;
  } else if (ts) {
    ts.textContent = 'Cached data';
  }
}

function updateBondsStats() {
  const countEl = document.getElementById('bondsCount');
  const totalEl = document.getElementById('bondsTotal');
  const statusEl = document.getElementById('bondsStatus');
  const tsEl = document.getElementById('bondsLastUpdated');

  if (countEl) countEl.textContent = luseBonds.length;
  if (totalEl) {
    const zmwTotal = luseBonds.filter(b => b.currency !== 'USD').reduce((s, b) => s + (b.amount || 0), 0);
    const usdTotal = luseBonds.filter(b => b.currency === 'USD').reduce((s, b) => s + (b.amount || 0), 0);
    let label = '';
    if (zmwTotal >= 1000000) label = 'K' + (zmwTotal / 1000000).toFixed(1) + 'M';
    else if (zmwTotal >= 1000) label = 'K' + (zmwTotal / 1000).toFixed(0) + 'K';
    else if (zmwTotal > 0) label = 'K' + zmwTotal.toLocaleString();
    if (usdTotal > 0) {
      if (label) label += ' + ';
      if (usdTotal >= 1000000) label += '$' + (usdTotal / 1000000).toFixed(1) + 'M';
      else label += '$' + usdTotal.toLocaleString();
    }
    totalEl.textContent = label || 'K0';
  }
  if (statusEl) {
    const running = luseBonds.some(b => b.status?.toLowerCase() === 'running');
    statusEl.textContent = running ? 'Active' : 'Matured';
    statusEl.style.color = running ? 'var(--success)' : 'var(--warning)';
  }
  if (tsEl && bondsLastFetched) {
    tsEl.textContent = `Updated ${bondsLastFetched.toLocaleTimeString()}`;
  } else if (tsEl) {
    tsEl.textContent = 'Cached data';
  }
}

function renderLuseStocks() {
  const tbody = document.getElementById('luseStocksTableBody');
  if (!tbody) return;

  tbody.innerHTML = luseStocks.map(stock => {
    const changeClass = stock.change > 0 ? 'positive' : stock.change < 0 ? 'negative' : 'neutral';
    const changeStr = stock.change > 0 ? `+${stock.change.toFixed(2)}` : stock.change < 0 ? stock.change.toFixed(2) : '-';
    const cur = stock.currency === 'USD' ? '$' : 'K';

    return `<tr class="luse-stock-row" data-ticker="${stock.ticker}" onclick="selectLuseStock('${stock.ticker}')">
      <td><span class="luse-ticker">${stock.ticker}</span></td>
      <td class="luse-company-name">${escapeHtml(stock.name)}</td>
      <td>${cur}${stock.price.toLocaleString('en', {minimumFractionDigits: 2})}</td>
      <td><span class="luse-change ${changeClass}">${changeStr}</span></td>
      <td>${stock.volume.toLocaleString()}</td>
      <td>${cur}${stock.value.toLocaleString('en', {minimumFractionDigits: 2})}</td>
      <td><canvas id="spark-${stock.ticker}" class="luse-sparkline" width="120" height="30"></canvas></td>
    </tr>`;
  }).join('');

  requestAnimationFrame(() => {
    luseStocks.forEach(stock => drawSparkline(stock.ticker));
  });
}

function drawSparkline(ticker) {
  const canvas = document.getElementById(`spark-${ticker}`);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const history = luseHistoryData[ticker] || [];
  if (history.length < 2) return;

  const data = history.slice(-30);
  const prices = data.map(d => d.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const w = canvas.width;
  const h = canvas.height;
  const pad = 2;

  ctx.clearRect(0, 0, w, h);
  const isUp = prices[prices.length - 1] >= prices[0];
  const style = getComputedStyle(document.documentElement);
  ctx.strokeStyle = isUp ? (style.getPropertyValue('--success').trim() || '#00ff00') : (style.getPropertyValue('--danger').trim() || '#ff5555');
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < prices.length; i++) {
    const x = pad + (i / (prices.length - 1)) * (w - pad * 2);
    const y = h - pad - ((prices[i] - min) / range) * (h - pad * 2);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function selectLuseStock(ticker) {
  selectedLuseStock = ticker;
  const stock = luseStocks.find(s => s.ticker === ticker);
  const title = document.getElementById('luseChartTitle');
  if (stock) title.textContent = `${stock.ticker} - ${stock.name}`;

  document.querySelectorAll('.luse-stock-row').forEach(row => {
    row.classList.toggle('selected', row.dataset.ticker === ticker);
  });
  renderLuseChart();
}

function resetLuseChart() {
  selectedLuseStock = null;
  const title = document.getElementById('luseChartTitle');
  if (title) title.textContent = 'LASI Performance';
  document.querySelectorAll('.luse-stock-row').forEach(row => row.classList.remove('selected'));
  renderLuseChart();
}

function renderLuseChart(period) {
  const canvas = document.getElementById('luseChart');
  if (!canvas || !canvas.offsetParent) return; // skip if hidden

  const ticker = selectedLuseStock || 'LASI';
  const history = luseHistoryData[ticker] || [];
  if (history.length === 0) return;

  if (!period) {
    const activeBtn = document.querySelector('.luse-period-btn.active');
    period = activeBtn ? activeBtn.dataset.period : '3m';
  }

  let days;
  switch(period) {
    case '1m': days = 22; break;
    case '3m': days = 66; break;
    case '6m': days = 132; break;
    default: days = 66;
  }

  const chartData = history.slice(-days);
  const labels = chartData.map(d => {
    const date = new Date(d.date);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  });
  const prices = chartData.map(d => d.price);

  const style = getComputedStyle(document.documentElement);
  const primaryColor = style.getPropertyValue('--primary').trim() || '#ffaa00';
  const textColor = style.getPropertyValue('--text-secondary').trim() || '#cc8800';
  const borderClr = style.getPropertyValue('--border').trim() || '#444444';
  const surfaceColor = style.getPropertyValue('--surface').trim() || '#2a2a2a';
  const isReiz = ticker === 'REIZ';

  if (luseChart) luseChart.destroy();

  luseChart = new Chart(canvas, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: ticker,
        data: prices,
        borderColor: primaryColor,
        backgroundColor: primaryColor + '15',
        borderWidth: 2,
        fill: true,
        tension: 0.3,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: primaryColor,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: surfaceColor,
          titleColor: primaryColor,
          bodyColor: textColor,
          borderColor: borderClr,
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          titleFont: { family: "'VT323', monospace", size: 16 },
          bodyFont: { family: "'VT323', monospace", size: 14 },
          callbacks: {
            label: function(ctx) {
              const prefix = isReiz ? '$' : 'K';
              return `${prefix}${ctx.parsed.y.toLocaleString('en', {minimumFractionDigits: 2})}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: borderClr + '40', drawBorder: false },
          ticks: { color: textColor, font: { family: "'VT323', monospace", size: 14 }, maxTicksLimit: 8 }
        },
        y: {
          grid: { color: borderClr + '40', drawBorder: false },
          ticks: {
            color: textColor,
            font: { family: "'VT323', monospace", size: 14 },
            callback: function(value) { return (isReiz ? '$' : 'K') + value.toLocaleString(); }
          }
        }
      }
    }
  });
}

function parseLuseDate(dateStr) {
  if (!dateStr) return new Date();
  const parts = dateStr.split(/[\/\-]/);
  if (parts.length < 3) return new Date();
  return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
}

function renderBonds() {
  const container = document.getElementById('bondsContainer');
  if (!container) return;

  container.innerHTML = luseBonds.map(bond => {
    const maturityDate = parseLuseDate(bond.maturityDate);
    const issueDate = parseLuseDate(bond.issueDate);
    const now = new Date();
    const daysToMaturity = Math.ceil((maturityDate - now) / (1000 * 60 * 60 * 24));
    const totalDays = Math.ceil((maturityDate - issueDate) / (1000 * 60 * 60 * 24));
    const elapsed = Math.ceil((now - issueDate) / (1000 * 60 * 60 * 24));
    const progress = Math.max(0, Math.min(100, (elapsed / totalDays) * 100));

    return `<div class="bond-card">
      <div class="bond-header">
        <h4 class="bond-name">${escapeHtml(bond.name)}</h4>
        <span class="bond-status-badge ${bond.status.toLowerCase()}">${bond.status}</span>
      </div>
      <div class="bond-details-grid">
        <div class="bond-detail"><span class="bond-label">Issuer</span><span class="bond-value">${escapeHtml(bond.issuer)}</span></div>
        <div class="bond-detail"><span class="bond-label">Face Value</span><span class="bond-value">${bond.currency === 'USD' ? '$' : 'K'}${bond.amount.toLocaleString()}</span></div>
        <div class="bond-detail"><span class="bond-label">Coupon Rate</span><span class="bond-value">${escapeHtml(bond.couponRate)}</span></div>
        <div class="bond-detail"><span class="bond-label">ISIN</span><span class="bond-value">${escapeHtml(bond.isin)}</span></div>
        <div class="bond-detail"><span class="bond-label">Tenor</span><span class="bond-value">${escapeHtml(bond.tenor)}</span></div>
        <div class="bond-detail"><span class="bond-label">Issue Date</span><span class="bond-value">${bond.issueDate}</span></div>
        <div class="bond-detail"><span class="bond-label">Maturity Date</span><span class="bond-value">${bond.maturityDate}</span></div>
        <div class="bond-detail"><span class="bond-label">Days to Maturity</span><span class="bond-value ${daysToMaturity <= 90 ? 'bond-maturing-soon' : ''}">${daysToMaturity > 0 ? daysToMaturity + ' days' : 'Matured'}</span></div>
      </div>
      <div class="bond-timeline">
        <div class="bond-timeline-header">
          <span>Bond Lifecycle Progress</span>
          <span>${Math.round(progress)}% elapsed</span>
        </div>
        <div class="bond-timeline-bar">
          <div class="bond-timeline-fill" style="width:${progress}%"></div>
        </div>
        <div class="bond-timeline-labels">
          <span>${bond.issueDate}</span>
          <span>${bond.maturityDate}</span>
        </div>
      </div>
    </div>`;
  }).join('');
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', init);

// Make functions available globally for onclick handlers
window.openEditExpenseModal = openEditExpenseModal;
window.openEditInvestmentModal = openEditInvestmentModal;
window.openEditTransactionModal = openEditTransactionModal;
window.openDeleteModal = openDeleteModal;
window.selectLuseStock = selectLuseStock;
window.resetLuseChart = resetLuseChart;
window.refreshLuseData = () => fetchLuseData(false);
window.refreshBondsData = () => fetchBondsData(false);
window.openEditHoldingModal = openEditHoldingModal;

// ==========================================
// MY PORTFOLIO (LUSE Shares)
// ==========================================

function getLuseStockByTicker(ticker) {
  return luseStocks.find(s => s.ticker === ticker);
}

function formatKwacha(amount) {
  const sign = amount < 0 ? '-' : '';
  return `${sign}K${Math.abs(amount).toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function populateHoldingTickerSelect(selected) {
  const select = document.getElementById('hdTicker');
  if (!select) return;
  const sorted = [...luseStocks].sort((a, b) => a.ticker.localeCompare(b.ticker));
  select.innerHTML = sorted.map(s =>
    `<option value="${s.ticker}" ${s.ticker === selected ? 'selected' : ''}>${s.ticker} — ${escapeHtml(s.name)}</option>`
  ).join('');
}

function openAddHoldingModal() {
  elements.holdingForm.reset();
  document.getElementById('holdingId').value = '';
  document.getElementById('holdingModalTitle').textContent = 'Add Holding';
  populateHoldingTickerSelect();
  elements.holdingModalOverlay.classList.remove('hidden');
}

function openEditHoldingModal(id) {
  const h = holdings.find(x => x.id === id);
  if (!h) return;
  document.getElementById('holdingId').value = h.id;
  document.getElementById('holdingModalTitle').textContent = 'Edit Holding';
  populateHoldingTickerSelect(h.ticker);
  document.getElementById('hdShares').value = h.shares;
  document.getElementById('hdAvgCost').value = h.avgCost ?? '';
  elements.holdingModalOverlay.classList.remove('hidden');
}

function closeHoldingModal() {
  elements.holdingModalOverlay.classList.add('hidden');
}

function handleHoldingFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('holdingId').value;
  const ticker = document.getElementById('hdTicker').value;
  const shares = parseFloat(document.getElementById('hdShares').value);
  const avgCostRaw = document.getElementById('hdAvgCost').value;
  const avgCost = avgCostRaw === '' ? null : parseFloat(avgCostRaw);

  if (!ticker || isNaN(shares) || shares <= 0) {
    showToast('Enter a ticker and share count', 'error');
    return;
  }

  const data = { ticker, shares, avgCost };

  if (id) {
    const idx = holdings.findIndex(h => h.id === id);
    holdings[idx] = { ...holdings[idx], ...data };
    showToast('Holding updated');
  } else {
    // If same ticker already exists, merge (weighted avg cost)
    const existing = holdings.find(h => h.ticker === ticker);
    if (existing) {
      const totalShares = existing.shares + shares;
      let merged = { ...existing, shares: totalShares };
      if (existing.avgCost != null && avgCost != null) {
        merged.avgCost = ((existing.avgCost * existing.shares) + (avgCost * shares)) / totalShares;
      } else if (avgCost != null) {
        merged.avgCost = avgCost;
      }
      const idx = holdings.findIndex(h => h.id === existing.id);
      holdings[idx] = merged;
      showToast(`Added to existing ${ticker} holding`);
    } else {
      holdings.push({ id: generateId(), ...data });
      showToast('Holding added');
    }
  }

  saveData();
  closeHoldingModal();
  renderPortfolio();
  updateDashboard();
}

function renderPortfolio() {
  const tbody = elements.portfolioTableBody;
  if (!tbody) return;

  const empty = elements.portfolioEmpty;
  if (holdings.length === 0) {
    tbody.innerHTML = '';
    empty?.classList.remove('hidden');
  } else {
    empty?.classList.add('hidden');
  }

  let totalMarket = 0;
  let totalCost = 0;

  tbody.innerHTML = holdings.map(h => {
    const stock = getLuseStockByTicker(h.ticker);
    const price = stock ? stock.price : 0;
    const companyName = stock ? stock.name : (LUSE_COMPANY_NAMES?.[h.ticker] || h.ticker);
    const marketValue = price * h.shares;
    const hasCost = h.avgCost != null && !isNaN(h.avgCost);
    const costBasis = hasCost ? h.avgCost * h.shares : 0;
    const gainLoss = hasCost ? marketValue - costBasis : null;
    const gainPct = hasCost && costBasis > 0 ? (gainLoss / costBasis) * 100 : null;

    totalMarket += marketValue;
    if (hasCost) totalCost += costBasis;

    const glClass = gainLoss == null ? 'neutral' : gainLoss > 0 ? 'positive' : gainLoss < 0 ? 'negative' : 'neutral';
    const glText = gainLoss == null ? '—' :
      `${formatKwacha(gainLoss)} <span class="stat-change ${glClass}" style="margin-left:6px;">${gainPct >= 0 ? '+' : ''}${gainPct.toFixed(2)}%</span>`;

    return `<tr>
      <td><span class="luse-ticker">${escapeHtml(h.ticker)}</span></td>
      <td class="luse-company-name">${escapeHtml(companyName)}</td>
      <td>${h.shares.toLocaleString()}</td>
      <td>${hasCost ? formatKwacha(h.avgCost) : '—'}</td>
      <td>K${price.toLocaleString('en', { minimumFractionDigits: 2 })}</td>
      <td>${formatKwacha(marketValue)}</td>
      <td>${glText}</td>
      <td>
        <div class="customer-actions" style="margin-top:0;">
          <button class="btn btn-icon" onclick="openEditHoldingModal('${h.id}')" title="Edit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn btn-icon" onclick="openDeleteModal('${h.id}', 'holding')" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('');

  const totalGain = totalCost > 0 ? totalMarket - totalCost : 0;
  const totalGainPct = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;

  if (elements.pfMarketValue) elements.pfMarketValue.textContent = formatKwacha(totalMarket);
  if (elements.pfCostBasis) elements.pfCostBasis.textContent = totalCost > 0 ? formatKwacha(totalCost) : '—';
  if (elements.pfGainLoss) {
    elements.pfGainLoss.textContent = totalCost > 0 ? formatKwacha(totalGain) : '—';
    elements.pfGainLoss.style.color = totalCost > 0
      ? (totalGain >= 0 ? 'var(--success)' : 'var(--danger)')
      : '';
  }
  if (elements.pfGainLossPct) {
    elements.pfGainLossPct.textContent = totalCost > 0 ? `${totalGain >= 0 ? '+' : ''}${totalGainPct.toFixed(2)}%` : '';
    elements.pfGainLossPct.className = 'stat-change ' + (totalGain >= 0 ? 'positive' : 'negative');
  }
  if (elements.pfCount) elements.pfCount.textContent = holdings.length;
}
