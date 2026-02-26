// NeonCRM Application

// Embedded customer data (for local file access without server)
const customersData = [
  {
    id: "c1a2b3c4-d5e6-4f7a-8b9c-0d1e2f3a4b5c",
    name: "Sarah Chen",
    email: "sarah.chen@techflow.io",
    phone: "+1 (555) 234-5678",
    company: "TechFlow Solutions",
    status: "active",
    dealsValue: 45000,
    lastContact: "2026-02-25T14:30:00Z",
    notes: "Key enterprise client. Interested in premium package upgrade."
  },
  {
    id: "d2e3f4a5-b6c7-4d8e-9f0a-1b2c3d4e5f6a",
    name: "Marcus Johnson",
    email: "marcus.j@constructco.com",
    phone: "+1 (555) 345-6789",
    company: "ConstructCo",
    status: "active",
    dealsValue: 28500,
    lastContact: "2026-02-24T09:15:00Z",
    notes: "Construction materials supplier. Quick payment history."
  },
  {
    id: "e3f4a5b6-c7d8-4e9f-0a1b-2c3d4e5f6a7b",
    name: "Emily Rodriguez",
    email: "emily.r@greenleaf.design",
    phone: "+1 (555) 456-7890",
    company: "GreenLeaf Design",
    status: "lead",
    dealsValue: 0,
    lastContact: "2026-02-26T11:00:00Z",
    notes: "New lead. Architecture firm looking for project management tool."
  },
  {
    id: "f4a5b6c7-d8e9-4f0a-1b2c-3d4e5f6a7b8c",
    name: "David Kim",
    email: "dkim@nexgen.tech",
    phone: "+1 (555) 567-8901",
    company: "NexGen Technologies",
    status: "active",
    dealsValue: 72000,
    lastContact: "2026-02-23T16:45:00Z",
    notes: "Top tier client. Annual contract renewed."
  },
  {
    id: "a5b6c7d8-e9f0-4a1b-2c3d-4e5f6a7b8c9d",
    name: "Lisa Thompson",
    email: "lisa.t@wellnessplus.com",
    phone: "+1 (555) 678-9012",
    company: "Wellness Plus",
    status: "inactive",
    dealsValue: 8500,
    lastContact: "2026-01-15T10:30:00Z",
    notes: "Paused subscription. Check in next quarter."
  },
  {
    id: "b6c7d8e9-f0a1-4b2c-3d4e-5f6a7b8c9d0e",
    name: "James Wilson",
    email: "jwilson@acmefinance.com",
    phone: "+1 (555) 789-0123",
    company: "Acme Financial",
    status: "active",
    dealsValue: 38000,
    lastContact: "2026-02-26T08:20:00Z",
    notes: "Referral from existing client. High potential."
  },
  {
    id: "c7d8e9f0-a1b2-4c3d-4e5f-6a7b8c9d0e1f",
    name: "Amanda Foster",
    email: "amanda@brightideas.agency",
    phone: "+1 (555) 890-1234",
    company: "Bright Ideas Agency",
    status: "lead",
    dealsValue: 0,
    lastContact: "2026-02-25T13:00:00Z",
    notes: "Marketing agency. Needs CRM for client management."
  },
  {
    id: "d8e9f0a1-b2c3-4d4e-5f6a-7b8c9d0e1f2a",
    name: "Robert Martinez",
    email: "r.martinez@globalfoods.co",
    phone: "+1 (555) 901-2345",
    company: "Global Foods Co",
    status: "active",
    dealsValue: 52000,
    lastContact: "2026-02-22T15:10:00Z",
    notes: "Food distribution. Large order potential."
  },
  {
    id: "e9f0a1b2-c3d4-4e5f-6a7b-8c9d0e1f2a3b",
    name: "Michelle Lee",
    email: "michelle.lee@innovateedu.org",
    phone: "+1 (555) 012-3456",
    company: "Innovate Edu",
    status: "inactive",
    dealsValue: 12000,
    lastContact: "2025-12-10T09:45:00Z",
    notes: "Educational nonprofit. Budget constraints."
  },
  {
    id: "f0a1b2c3-d4e5-4f6a-7b8c-9d0e1f2a3b4c",
    name: "Christopher Brown",
    email: "chris.brown@urbanbuild.dev",
    phone: "+1 (555) 123-4567",
    company: "Urban Development",
    status: "active",
    dealsValue: 95000,
    lastContact: "2026-02-26T10:30:00Z",
    notes: "Major account. Multiple projects in pipeline."
  },
  {
    id: "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
    name: "Jennifer Adams",
    email: "j.adams@sparkleclean.net",
    phone: "+1 (555) 234-5670",
    company: "Sparkle Clean Services",
    status: "lead",
    dealsValue: 0,
    lastContact: "2026-02-24T14:20:00Z",
    notes: "New inquiry. Cleaning service franchise."
  },
  {
    id: "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
    name: "Daniel Harris",
    email: "dharris@mediapro.com",
    phone: "+1 (555) 345-6780",
    company: "Media Pro Studios",
    status: "active",
    dealsValue: 31000,
    lastContact: "2026-02-21T11:55:00Z",
    notes: "Video production company. Satisfied client."
  }
];

// State
let customers = [];
let currentView = 'dashboard';
let viewMode = 'grid';
let searchQuery = '';
let statusFilter = 'all';
let customerToDelete = null;

// DOM Elements
const elements = {
  // Views
  dashboardView: document.getElementById('dashboardView'),
  customersView: document.getElementById('customersView'),
  
  // Navigation
  navItems: document.querySelectorAll('.nav-item'),
  sidebar: document.getElementById('sidebar'),
  sidebarToggle: document.getElementById('sidebarToggle'),
  menuToggle: document.getElementById('menuToggle'),
  
  // Search & Filter
  searchInput: document.getElementById('searchInput'),
  statusFilter: document.getElementById('statusFilter'),
  
  // Theme
  themeToggle: document.getElementById('themeToggle'),
  
  // View Toggle
  viewBtns: document.querySelectorAll('.view-btn'),
  customersGrid: document.getElementById('customersGrid'),
  customersList: document.getElementById('customersList'),
  
  // Customer Actions
  addCustomerBtn: document.getElementById('addCustomerBtn'),
  
  // Modal
  modalOverlay: document.getElementById('modalOverlay'),
  modalTitle: document.getElementById('modalTitle'),
  modalClose: document.getElementById('modalClose'),
  customerForm: document.getElementById('customerForm'),
  cancelBtn: document.getElementById('cancelBtn'),
  
  // Delete Modal
  deleteModalOverlay: document.getElementById('deleteModalOverlay'),
  deleteCustomerName: document.getElementById('deleteCustomerName'),
  cancelDeleteBtn: document.getElementById('cancelDeleteBtn'),
  confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
  
  // Empty State
  emptyState: document.getElementById('emptyState'),
  
  // Stats
  statCustomers: document.getElementById('statCustomers'),
  statRevenue: document.getElementById('statRevenue'),
  statLeads: document.getElementById('statLeads'),
  statConversion: document.getElementById('statConversion'),
  
  // Activity
  activityList: document.getElementById('activityList'),
  
  // Toast
  toast: document.getElementById('toast'),
  toastMessage: document.getElementById('toastMessage'),
  
  // Table
  customersTableBody: document.getElementById('customersTableBody'),
};

// Initialize App
async function init() {
  await loadCustomers();
  initTheme();
  initEventListeners();
  updateDashboard();
  renderCustomers();
}

// Load customers (embedded data for local file access)
function loadCustomers() {
  try {
    customers = [...customersData];
  } catch (error) {
    console.error('Error loading customers:', error);
    showToast('Error loading customer data', 'error');
  }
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
  
  // Status filter
  elements.statusFilter.addEventListener('change', handleFilterChange);
  
  // View toggle
  elements.viewBtns.forEach(btn => {
    btn.addEventListener('click', handleViewModeChange);
  });
  
  // Add customer
  elements.addCustomerBtn.addEventListener('click', openAddModal);
  
  // Modal
  elements.modalClose.addEventListener('click', closeModal);
  elements.cancelBtn.addEventListener('click', closeModal);
  elements.customerForm.addEventListener('submit', handleFormSubmit);
  
  // Delete modal
  elements.cancelDeleteBtn.addEventListener('click', closeDeleteModal);
  elements.confirmDeleteBtn.addEventListener('click', confirmDelete);
  
  // Close modals on overlay click
  elements.modalOverlay.addEventListener('click', (e) => {
    if (e.target === elements.modalOverlay) closeModal();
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
}

// Navigation
function handleNavClick(e) {
  e.preventDefault();
  
  const view = e.currentTarget.dataset.view;
  if (!view) return;
  
  // Update active nav item
  elements.navItems.forEach(item => item.classList.remove('active'));
  e.currentTarget.classList.add('active');
  
  // Show corresponding view
  elements.dashboardView.classList.add('hidden');
  elements.customersView.classList.add('hidden');
  
  if (view === 'dashboard') {
    elements.dashboardView.classList.remove('hidden');
    currentView = 'dashboard';
    updateDashboard();
  } else if (view === 'customers' || view === 'leads' || view === 'deals') {
    elements.customersView.classList.remove('hidden');
    currentView = 'customers';
    
    // Special filter for leads view
    if (view === 'leads') {
      elements.statusFilter.value = 'lead';
      statusFilter = 'lead';
    } else if (view === 'deals') {
      elements.statusFilter.value = 'all';
      statusFilter = 'all';
    }
    
    renderCustomers();
  } else {
    // For settings and other views, show customers
    elements.customersView.classList.remove('hidden');
    currentView = 'customers';
    renderCustomers();
  }
}

// Search
function handleSearch(e) {
  searchQuery = e.target.value.toLowerCase();
  renderCustomers();
}

// Filter
function handleFilterChange(e) {
  statusFilter = e.target.value;
  renderCustomers();
}

// View Mode
function handleViewModeChange(e) {
  const mode = e.currentTarget.dataset.viewMode;
  viewMode = mode;
  
  elements.viewBtns.forEach(btn => btn.classList.remove('active'));
  e.currentTarget.classList.add('active');
  
  if (mode === 'grid') {
    elements.customersGrid.classList.remove('hidden');
    elements.customersList.classList.add('hidden');
  } else {
    elements.customersGrid.classList.add('hidden');
    elements.customersList.classList.remove('hidden');
  }
  
  renderCustomers();
}

// Dashboard
function updateDashboard() {
  const activeCustomers = customers.filter(c => c.status === 'active');
  const leads = customers.filter(c => c.status === 'lead');
  const totalRevenue = customers.reduce((sum, c) => sum + (c.dealsValue || 0), 0);
  const conversionRate = customers.length > 0 
    ? Math.round((activeCustomers.length / customers.length) * 100) 
    : 0;
  
  elements.statCustomers.textContent = customers.length;
  elements.statRevenue.textContent = formatCurrency(totalRevenue);
  elements.statLeads.textContent = leads.length;
  elements.statConversion.textContent = `${conversionRate}%`;
  
  renderRecentActivity();
}

function renderRecentActivity() {
  const sortedCustomers = [...customers]
    .sort((a, b) => new Date(b.lastContact) - new Date(a.lastContact))
    .slice(0, 5);
  
  elements.activityList.innerHTML = sortedCustomers.map(customer => `
    <div class="activity-item">
      <div class="activity-avatar">${getInitials(customer.name)}</div>
      <div class="activity-content">
        <div class="activity-text">
          <span>${customer.name}</span> ${getActivityVerb(customer.status)}
        </div>
        <div class="activity-time">${formatRelativeTime(customer.lastContact)}</div>
      </div>
    </div>
  `).join('');
}

function getActivityVerb(status) {
  switch (status) {
    case 'active': return 'is now active';
    case 'inactive': return 'became inactive';
    case 'lead': return 'was added as a lead';
    default: return 'was updated';
  }
}

// Render Customers
function renderCustomers() {
  let filtered = customers;
  
  // Apply search filter
  if (searchQuery) {
    filtered = filtered.filter(c => 
      c.name.toLowerCase().includes(searchQuery) ||
      c.email.toLowerCase().includes(searchQuery) ||
      (c.company && c.company.toLowerCase().includes(searchQuery))
    );
  }
  
  // Apply status filter
  if (statusFilter !== 'all') {
    filtered = filtered.filter(c => c.status === statusFilter);
  }
  
  // Show/hide empty state
  if (filtered.length === 0) {
    elements.customersGrid.classList.add('hidden');
    elements.customersList.classList.add('hidden');
    elements.emptyState.classList.remove('hidden');
    return;
  } else {
    elements.emptyState.classList.add('hidden');
  }
  
  // Render based on view mode
  if (viewMode === 'grid') {
    elements.customersGrid.classList.remove('hidden');
    elements.customersList.classList.add('hidden');
    renderGridView(filtered);
  } else {
    elements.customersGrid.classList.add('hidden');
    elements.customersList.classList.remove('hidden');
    renderListView(filtered);
  }
}

function renderGridView(customerList) {
  elements.customersGrid.innerHTML = customerList.map(customer => `
    <div class="customer-card">
      <div class="customer-card-header">
        <div class="customer-avatar ${customer.status}">${getInitials(customer.name)}</div>
        <div class="customer-info">
          <h4>${escapeHtml(customer.name)}</h4>
          <div class="customer-email">${escapeHtml(customer.email)}</div>
        </div>
      </div>
      <div class="customer-company">
        <strong>${escapeHtml(customer.company || 'No company')}</strong>
      </div>
      <div class="customer-details">
        <span class="customer-status ${customer.status}">${customer.status}</span>
        <div class="customer-deals">
          <div class="deals-label">Deals Value</div>
          <div class="deals-value">${formatCurrency(customer.dealsValue || 0)}</div>
        </div>
      </div>
      <div class="customer-actions">
        <button class="btn btn-secondary" onclick="openEditModal('${customer.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
          Edit
        </button>
        <button class="btn btn-icon" onclick="openDeleteModal('${customer.id}')" title="Delete">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </div>
    </div>
  `).join('');
}

function renderListView(customerList) {
  elements.customersTableBody.innerHTML = customerList.map(customer => `
    <tr>
      <td>
        <div class="customer-name-cell">
          <div class="customer-avatar ${customer.status}">${getInitials(customer.name)}</div>
          <span>${escapeHtml(customer.name)}</span>
        </div>
      </td>
      <td>${escapeHtml(customer.email)}</td>
      <td>${escapeHtml(customer.company || '-')}</td>
      <td><span class="customer-status ${customer.status}">${customer.status}</span></td>
      <td>${formatCurrency(customer.dealsValue || 0)}</td>
      <td>${formatDate(customer.lastContact)}</td>
      <td>
        <div class="customer-actions" style="margin-top: 0;">
          <button class="btn btn-icon" onclick="openEditModal('${customer.id}')" title="Edit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button class="btn btn-icon" onclick="openDeleteModal('${customer.id}')" title="Delete">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Modal Functions
function openAddModal() {
  elements.modalTitle.textContent = 'Add Customer';
  elements.customerForm.reset();
  document.getElementById('customerId').value = '';
  document.getElementById('dealsValue').value = '0';
  elements.modalOverlay.classList.remove('hidden');
}

function openEditModal(id) {
  const customer = customers.find(c => c.id === id);
  if (!customer) return;
  
  elements.modalTitle.textContent = 'Edit Customer';
  document.getElementById('customerId').value = customer.id;
  document.getElementById('name').value = customer.name;
  document.getElementById('email').value = customer.email;
  document.getElementById('phone').value = customer.phone || '';
  document.getElementById('company').value = customer.company || '';
  document.getElementById('status').value = customer.status;
  document.getElementById('dealsValue').value = customer.dealsValue || 0;
  document.getElementById('notes').value = customer.notes || '';
  
  elements.modalOverlay.classList.remove('hidden');
}

function closeModal() {
  elements.modalOverlay.classList.add('hidden');
  elements.customerForm.reset();
}

function handleFormSubmit(e) {
  e.preventDefault();
  
  const id = document.getElementById('customerId').value;
  const customerData = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    company: document.getElementById('company').value.trim(),
    status: document.getElementById('status').value,
    dealsValue: parseFloat(document.getElementById('dealsValue').value) || 0,
    notes: document.getElementById('notes').value.trim(),
    lastContact: new Date().toISOString(),
  };
  
  if (id) {
    // Update existing
    const index = customers.findIndex(c => c.id === id);
    if (index !== -1) {
      customers[index] = { ...customers[index], ...customerData };
      showToast('Customer updated successfully');
    }
  } else {
    // Add new
    customerData.id = generateId();
    customers.push(customerData);
    showToast('Customer added successfully');
  }
  
  closeModal();
  renderCustomers();
  updateDashboard();
}

// Delete Functions
function openDeleteModal(id) {
  const customer = customers.find(c => c.id === id);
  if (!customer) return;
  
  customerToDelete = id;
  elements.deleteCustomerName.textContent = customer.name;
  elements.deleteModalOverlay.classList.remove('hidden');
}

function closeDeleteModal() {
  elements.deleteModalOverlay.classList.add('hidden');
  customerToDelete = null;
}

function confirmDelete() {
  if (!customerToDelete) return;
  
  customers = customers.filter(c => c.id !== customerToDelete);
  showToast('Customer deleted successfully');
  
  closeDeleteModal();
  renderCustomers();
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
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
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
  
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return formatDate(dateString);
}

function escapeHtml(text) {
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

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', init);

// Make functions available globally for onclick handlers
window.openEditModal = openEditModal;
window.openDeleteModal = openDeleteModal;
