// Global variables
let currentSection = 'dashboard';
let tasks = [];
let expenses = [];
let income = [];
let contacts = [];
let documents = [];
let activities = [];
let isAuthenticated = false;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    checkAuthState();
});

// Authentication Functions
function checkAuthState() {
    CloudStorage.onAuthStateChanged(function(user) {
        if (user) {
            // User is signed in
            isAuthenticated = true;
            document.getElementById('userEmail').textContent = user.email;
            showMainApp();
            loadAllData();
        } else {
            // User is signed out
            isAuthenticated = false;
            showAuthOverlay();
        }
    });
}

function showAuthOverlay() {
    document.getElementById('auth-overlay').style.display = 'flex';
    document.getElementById('main-app').classList.add('hidden');
    showLoginForm();
}

function showMainApp() {
    document.getElementById('auth-overlay').style.display = 'none';
    document.getElementById('main-app').classList.remove('hidden');
    loadDashboard();
    checkTaskReminders();
    
    // Check for overdue tasks every minute
    setInterval(checkOverdueTasks, 60000);
}

// Authentication Form Functions
function showLoginForm() {
    hideAllAuthForms();
    document.getElementById('login-form').classList.add('active');
}

function showSignupForm() {
    hideAllAuthForms();
    document.getElementById('signup-form').classList.add('active');
}

function showForgotPasswordForm() {
    hideAllAuthForms();
    document.getElementById('forgot-password-form').classList.add('active');
}

function hideAllAuthForms() {
    document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.remove('active');
    });
}

// Authentication Actions
async function signInWithGoogle() {
    try {
        showLoading('Signing in with Google...');
        await CloudStorage.signInWithGoogle();
        hideLoading();
    } catch (error) {
        hideLoading();
        showError('Failed to sign in with Google: ' + error.message);
    }
}

async function signOut() {
    try {
        showLoading('Signing out...');
        await CloudStorage.signOut();
        hideLoading();
    } catch (error) {
        hideLoading();
        showError('Failed to sign out: ' + error.message);
    }
}

// Initialize app
function initializeApp() {
    // Set default dates for forms
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('expenseDate').value = today;
    document.getElementById('incomeDate').value = today;
    
    // Set default datetime for tasks (current time + 1 hour)
    const tomorrow = new Date();
    tomorrow.setHours(tomorrow.getHours() + 1);
    document.getElementById('taskDueDate').value = tomorrow.toISOString().slice(0, 16);
}

// Setup event listeners
function setupEventListeners() {
    // Authentication form listeners
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
    document.getElementById('forgotPasswordForm').addEventListener('submit', handleForgotPassword);
    
    // Main app form listeners
    document.getElementById('taskForm').addEventListener('submit', handleTaskSubmit);
    document.getElementById('expenseForm').addEventListener('submit', handleExpenseSubmit);
    document.getElementById('incomeForm').addEventListener('submit', handleIncomeSubmit);
    document.getElementById('contactForm').addEventListener('submit', handleContactSubmit);
    
    // Modal close listeners
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Click outside modal to close
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target.id);
        }
    });
}

// Authentication Handlers
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        showLoading('Signing in...');
        await CloudStorage.signIn(email, password);
        hideLoading();
    } catch (error) {
        hideLoading();
        showError('Login failed: ' + error.message);
    }
}

async function handleSignup(e) {
    e.preventDefault();
    
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password !== confirmPassword) {
        showError('Passwords do not match');
        return;
    }
    
    if (password.length < 6) {
        showError('Password must be at least 6 characters long');
        return;
    }
    
    try {
        showLoading('Creating account...');
        await CloudStorage.signUp(email, password);
        hideLoading();
    } catch (error) {
        hideLoading();
        showError('Signup failed: ' + error.message);
    }
}

async function handleForgotPassword(e) {
    e.preventDefault();
    
    const email = document.getElementById('resetEmail').value;
    
    try {
        showLoading('Sending reset email...');
        await CloudStorage.resetPassword(email);
        hideLoading();
        showError('Password reset email sent! Check your inbox.', 'success');
        showLoginForm();
    } catch (error) {
        hideLoading();
        showError('Failed to send reset email: ' + error.message);
    }
}

// Data Loading Functions
async function loadAllData() {
    try {
        showLoading('Loading your data...');
        
        // Load all data in parallel
        const [tasksData, expensesData, incomeData, contactsData, documentsData, activitiesData] = await Promise.all([
            CloudStorage.getData('tasks'),
            CloudStorage.getData('expenses'),
            CloudStorage.getData('income'),
            CloudStorage.getData('contacts'),
            CloudStorage.getDocuments(),
            CloudStorage.getData('activities')
        ]);
        
        tasks = tasksData;
        expenses = expensesData;
        income = incomeData;
        contacts = contactsData;
        documents = documentsData;
        activities = activitiesData;
        
        hideLoading();
        console.log('All data loaded successfully');
    } catch (error) {
        hideLoading();
        console.error('Error loading data:', error);
        showError('Failed to load data: ' + error.message);
    }
}

// Navigation Functions
function switchSection(section) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    
    // Show selected section
    document.getElementById(section).classList.add('active');
    event.target.classList.add('active');
    
    currentSection = section;
    
    // Load section-specific data
    switch(section) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'documents':
            loadDocuments();
            break;
        case 'tasks':
            loadTasks();
            break;
        case 'expenses':
            loadExpenses();
            break;
        case 'income':
            loadIncome();
            break;
        case 'crm':
            loadContacts();
            break;
    }
}

// Dashboard Functions
function loadDashboard() {
    // Tasks Summary
    const pendingTasks = tasks.filter(task => !task.completed).length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const overdueTasks = tasks.filter(task => !task.completed && new Date(task.dueDate) < new Date()).length;
    
    document.getElementById('tasks-summary').innerHTML = `
        <div style="display: flex; justify-content: space-around; text-align: center;">
            <div>
                <div style="font-size: 2rem; font-weight: 700; color: #667eea;">${pendingTasks}</div>
                <div style="color: #666; font-size: 0.9rem;">Pending</div>
            </div>
            <div>
                <div style="font-size: 2rem; font-weight: 700; color: #28a745;">${completedTasks}</div>
                <div style="color: #666; font-size: 0.9rem;">Completed</div>
            </div>
            <div>
                <div style="font-size: 2rem; font-weight: 700; color: #dc3545;">${overdueTasks}</div>
                <div style="color: #666; font-size: 0.9rem;">Overdue</div>
            </div>
        </div>
    `;
    
    // Financial Summary
    const totalIncome = income.reduce((sum, item) => sum + parseFloat(item.amount), 0);
    const totalExpenses = expenses.reduce((sum, item) => sum + parseFloat(item.amount), 0);
    const netBalance = totalIncome - totalExpenses;
    
    document.getElementById('financial-summary').innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 10px;">
            <div style="display: flex; justify-content: space-between;">
                <span>Total Income:</span>
                <span style="color: #28a745; font-weight: 600;">$${totalIncome.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
                <span>Total Expenses:</span>
                <span style="color: #dc3545; font-weight: 600;">$${totalExpenses.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; border-top: 1px solid #e1e5e9; padding-top: 10px; font-weight: 600;">
                <span>Net Balance:</span>
                <span style="color: ${netBalance >= 0 ? '#28a745' : '#dc3545'};">$${netBalance.toFixed(2)}</span>
            </div>
        </div>
    `;
    
    // Recent Activities
    const recentActivities = activities.slice(-5).reverse();
    document.getElementById('recent-activities').innerHTML = recentActivities.length > 0 ? 
        recentActivities.map(activity => `
            <div style="padding: 10px 0; border-bottom: 1px solid #f8f9fa;">
                <div style="font-weight: 500; color: #333;">${activity.title}</div>
                <div style="color: #666; font-size: 0.9rem;">${formatDateTime(activity.timestamp)}</div>
            </div>
        `).join('') :
        '<div style="color: #666; text-align: center; padding: 20px;">No recent activities</div>';
}

// Document Functions
function loadDocuments() {
    const documentsList = document.getElementById('documents-list');
    
    if (documents.length === 0) {
        documentsList.innerHTML = '<div style="text-align: center; color: #666; padding: 40px;">No documents uploaded yet</div>';
        return;
    }
    
    documentsList.innerHTML = documents.map(doc => `
        <div class="document-item">
            <div class="document-header">
                <div>
                    <div class="document-name">${doc.name}</div>
                    <div class="document-size">${formatFileSize(doc.size)}</div>
                </div>
                <div class="document-actions">
                    <button class="btn btn-primary btn-small" onclick="viewDocument('${doc.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-danger btn-small" onclick="deleteDocument('${doc.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
            <div class="document-meta">
                <span>Uploaded: ${formatDate(doc.uploadedAt)}</span>
            </div>
        </div>
    `).join('');
}

async function handleFileUpload(files) {
    if (!files || files.length === 0) return;
    
    try {
        showLoading('Uploading document...');
        
        for (let file of files) {
            if (file.type === 'text/html' || file.name.endsWith('.html') || file.name.endsWith('.htm')) {
                await CloudStorage.saveDocument(file);
                await addActivity('document', `Uploaded document: ${file.name}`);
            } else {
                showError('Only HTML files are allowed');
            }
        }
        
        hideLoading();
        loadDocuments();
    } catch (error) {
        hideLoading();
        showError('Failed to upload document: ' + error.message);
    }
}

async function viewDocument(id) {
    const document = documents.find(doc => doc.id === id);
    if (!document) return;
    
    try {
        showLoading('Loading document...');
        
        const response = await fetch(document.url);
        const content = await response.text();
        
        document.getElementById('documentTitle').textContent = document.name;
        document.getElementById('documentContent').innerHTML = content;
        
        hideLoading();
        openModal('documentModal');
    } catch (error) {
        hideLoading();
        showError('Failed to load document: ' + error.message);
    }
}

async function deleteDocument(id) {
    if (!confirm('Are you sure you want to delete this document?')) return;
    
    try {
        showLoading('Deleting document...');
        await CloudStorage.deleteDocument(id);
        await addActivity('document', `Deleted document`);
        hideLoading();
        loadDocuments();
    } catch (error) {
        hideLoading();
        showError('Failed to delete document: ' + error.message);
    }
}

// Task Functions
function loadTasks() {
    const tasksList = document.getElementById('tasks-list');
    const filter = document.getElementById('taskFilter').value;
    
    let filteredTasks = tasks;
    
    switch(filter) {
        case 'pending':
            filteredTasks = tasks.filter(task => !task.completed);
            break;
        case 'completed':
            filteredTasks = tasks.filter(task => task.completed);
            break;
        case 'overdue':
            filteredTasks = tasks.filter(task => !task.completed && new Date(task.dueDate) < new Date());
            break;
    }
    
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = '<div style="text-align: center; color: #666; padding: 40px;">No tasks found</div>';
        return;
    }
    
    tasksList.innerHTML = filteredTasks.map(task => `
        <div class="task-item ${task.completed ? 'completed' : ''} ${!task.completed && new Date(task.dueDate) < new Date() ? 'overdue' : ''}">
            <div class="task-header">
                <div>
                    <div class="task-title">${task.title}</div>
                    <div class="task-description">${task.description || ''}</div>
                </div>
                <span class="task-priority ${task.priority}">${task.priority}</span>
            </div>
            <div class="task-meta">
                <span>Due: ${formatDateTime(task.dueDate)}</span>
                <div class="task-actions">
                    ${!task.completed ? 
                        `<button class="btn btn-success btn-small" onclick="completeTask('${task.id}')">
                            <i class="fas fa-check"></i> Complete
                        </button>` : ''
                    }
                    <button class="btn btn-danger btn-small" onclick="deleteTask('${task.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function filterTasks() {
    loadTasks();
}

async function completeTask(id) {
    try {
        await CloudStorage.updateData('tasks', id, { completed: true });
        await addActivity('task', `Completed task`);
        loadTasks();
        loadDashboard();
    } catch (error) {
        showError('Failed to complete task: ' + error.message);
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
        await CloudStorage.deleteData('tasks', id);
        await addActivity('task', `Deleted task`);
        loadTasks();
        loadDashboard();
    } catch (error) {
        showError('Failed to delete task: ' + error.message);
    }
}

// Expense Functions
function loadExpenses() {
    const expensesList = document.getElementById('expenses-list');
    const filter = document.getElementById('expenseFilter').value;
    
    let filteredExpenses = expenses;
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    
    switch(filter) {
        case 'this-month':
            filteredExpenses = expenses.filter(expense => new Date(expense.date) >= thisMonth);
            break;
        case 'last-month':
            filteredExpenses = expenses.filter(expense => 
                new Date(expense.date) >= lastMonth && new Date(expense.date) < thisMonth
            );
            break;
    }
    
    // Update summary
    const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
    document.getElementById('expenses-summary').innerHTML = `
        <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
            <h3 style="margin-bottom: 10px;">Total: $${totalExpenses.toFixed(2)}</h3>
        </div>
    `;
    
    if (filteredExpenses.length === 0) {
        expensesList.innerHTML = '<div style="text-align: center; color: #666; padding: 40px;">No expenses found</div>';
        return;
    }
    
    expensesList.innerHTML = filteredExpenses.map(expense => `
        <div class="expense-item">
            <div class="expense-header">
                <div>
                    <div class="expense-title">${expense.title}</div>
                    <div class="expense-category">${expense.category}</div>
                </div>
                <div class="expense-amount">$${parseFloat(expense.amount).toFixed(2)}</div>
            </div>
            <div class="expense-meta">
                <span>Date: ${formatDate(expense.date)}</span>
                ${expense.split ? `<span>Split: ${expense.split}</span>` : ''}
            </div>
        </div>
    `).join('');
}

function filterExpenses() {
    loadExpenses();
}

// Income Functions
function loadIncome() {
    const incomeList = document.getElementById('income-list');
    
    // Update summary
    const totalIncome = income.reduce((sum, item) => sum + parseFloat(item.amount), 0);
    document.getElementById('income-summary').innerHTML = `
        <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
            <h3 style="margin-bottom: 10px;">Total: $${totalIncome.toFixed(2)}</h3>
        </div>
    `;
    
    if (income.length === 0) {
        incomeList.innerHTML = '<div style="text-align: center; color: #666; padding: 40px;">No income entries found</div>';
        return;
    }
    
    incomeList.innerHTML = income.map(item => `
        <div class="income-item">
            <div class="income-header">
                <div>
                    <div class="income-title">${item.title}</div>
                    <div class="income-category">${item.category}</div>
                </div>
                <div class="income-amount">$${parseFloat(item.amount).toFixed(2)}</div>
            </div>
            <div class="income-meta">
                <span>Date: ${formatDate(item.date)}</span>
            </div>
        </div>
    `).join('');
}

// CRM Functions
function loadContacts() {
    const contactsList = document.getElementById('contacts-list');
    
    if (contacts.length === 0) {
        contactsList.innerHTML = '<div style="text-align: center; color: #666; padding: 40px;">No contacts found</div>';
        return;
    }
    
    contactsList.innerHTML = contacts.map(contact => `
        <div class="contact-item">
            <div class="contact-header">
                <div>
                    <div class="contact-name">${contact.name}</div>
                    ${contact.company ? `<div class="contact-company">${contact.company}</div>` : ''}
                </div>
            </div>
            <div class="contact-info">
                ${contact.email ? `<span><i class="fas fa-envelope"></i>${contact.email}</span>` : ''}
                ${contact.phone ? `<span><i class="fas fa-phone"></i>${contact.phone}</span>` : ''}
            </div>
            ${contact.notes ? `<div class="contact-notes">${contact.notes}</div>` : ''}
        </div>
    `).join('');
}

function filterContacts() {
    const searchTerm = document.getElementById('contactSearch').value.toLowerCase();
    const contactItems = document.querySelectorAll('.contact-item');
    
    contactItems.forEach(item => {
        const name = item.querySelector('.contact-name').textContent.toLowerCase();
        const company = item.querySelector('.contact-company')?.textContent.toLowerCase() || '';
        const email = item.querySelector('.contact-info span')?.textContent.toLowerCase() || '';
        
        if (name.includes(searchTerm) || company.includes(searchTerm) || email.includes(searchTerm)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Form Handlers
async function handleTaskSubmit(e) {
    e.preventDefault();
    
    const task = {
        id: generateId(),
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        dueDate: document.getElementById('taskDueDate').value,
        priority: document.getElementById('taskPriority').value,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    try {
        tasks.push(task);
        await CloudStorage.saveData('tasks', tasks);
        await addActivity('task', `Added task: ${task.title}`);
        
        closeModal('taskModal');
        document.getElementById('taskForm').reset();
        loadTasks();
        loadDashboard();
    } catch (error) {
        showError('Failed to add task: ' + error.message);
    }
}

async function handleExpenseSubmit(e) {
    e.preventDefault();
    
    const expense = {
        id: generateId(),
        title: document.getElementById('expenseTitle').value,
        amount: document.getElementById('expenseAmount').value,
        category: document.getElementById('expenseCategory').value,
        date: document.getElementById('expenseDate').value,
        split: document.getElementById('expenseSplit').value,
        createdAt: new Date().toISOString()
    };
    
    try {
        expenses.push(expense);
        await CloudStorage.saveData('expenses', expenses);
        await addActivity('expense', `Added expense: ${expense.title} - $${expense.amount}`);
        
        closeModal('expenseModal');
        document.getElementById('expenseForm').reset();
        loadExpenses();
        loadDashboard();
    } catch (error) {
        showError('Failed to add expense: ' + error.message);
    }
}

async function handleIncomeSubmit(e) {
    e.preventDefault();
    
    const incomeItem = {
        id: generateId(),
        title: document.getElementById('incomeTitle').value,
        amount: document.getElementById('incomeAmount').value,
        category: document.getElementById('incomeCategory').value,
        date: document.getElementById('incomeDate').value,
        createdAt: new Date().toISOString()
    };
    
    try {
        income.push(incomeItem);
        await CloudStorage.saveData('income', income);
        await addActivity('income', `Added income: ${incomeItem.title} - $${incomeItem.amount}`);
        
        closeModal('incomeModal');
        document.getElementById('incomeForm').reset();
        loadIncome();
        loadDashboard();
    } catch (error) {
        showError('Failed to add income: ' + error.message);
    }
}

async function handleContactSubmit(e) {
    e.preventDefault();
    
    const contact = {
        id: generateId(),
        name: document.getElementById('contactName').value,
        email: document.getElementById('contactEmail').value,
        phone: document.getElementById('contactPhone').value,
        company: document.getElementById('contactCompany').value,
        notes: document.getElementById('contactNotes').value,
        createdAt: new Date().toISOString()
    };
    
    try {
        contacts.push(contact);
        await CloudStorage.saveData('contacts', contacts);
        await addActivity('contact', `Added contact: ${contact.name}`);
        
        closeModal('contactModal');
        document.getElementById('contactForm').reset();
        loadContacts();
        loadDashboard();
    } catch (error) {
        showError('Failed to add contact: ' + error.message);
    }
}

// Modal Functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Utility Functions
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

async function addActivity(type, title) {
    const activity = {
        id: generateId(),
        type: type,
        title: title,
        timestamp: new Date().toISOString()
    };
    
    activities.unshift(activity);
    if (activities.length > 50) activities = activities.slice(0, 50); // Keep only last 50 activities
    
    try {
        await CloudStorage.saveData('activities', activities);
    } catch (error) {
        console.error('Failed to save activity:', error);
    }
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}

function formatDateTime(dateString) {
    return new Date(dateString).toLocaleString();
}

function formatTime(timeString) {
    return new Date(timeString).toLocaleTimeString();
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Task Reminder Functions
function checkTaskReminders() {
    const now = new Date();
    const upcomingTasks = tasks.filter(task => 
        !task.completed && 
        new Date(task.dueDate) > now && 
        new Date(task.dueDate) <= new Date(now.getTime() + 24 * 60 * 60 * 1000) // Next 24 hours
    );
    
    if (upcomingTasks.length > 0) {
        showError(`You have ${upcomingTasks.length} task(s) due soon!`, 'warning');
    }
}

function checkOverdueTasks() {
    const overdueTasks = tasks.filter(task => 
        !task.completed && new Date(task.dueDate) < new Date()
    );
    
    if (overdueTasks.length > 0) {
        loadTasks(); // Refresh the display to show overdue styling
    }
}

// UI Utility Functions
function showLoading(message = 'Loading...') {
    document.getElementById('loading-message').textContent = message;
    document.getElementById('loading-overlay').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loading-overlay').classList.add('hidden');
}

function showError(message, type = 'error') {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.background = type === 'success' ? '#28a745' : type === 'warning' ? '#ffc107' : '#dc3545';
    
    errorDiv.innerHTML = `
        <div class="error-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'exclamation-circle'}"></i>
            <p>${message}</p>
            <button onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    document.body.appendChild(errorDiv);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentElement) {
            errorDiv.remove();
        }
    }, 5000);
} 