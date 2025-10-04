/**
 * Popup script for LLM Sensitive Query Detector
 * Handles the extension popup interface and settings
 */

// Configuration
const BACKEND_URL = 'http://127.0.0.1:5000';

// DOM elements
let elements = {};

// Statistics
let stats = {
    queriesChecked: 0,
    warningsShown: 0,
    queriesBlocked: 0
};

/**
 * Initialize the popup
 */
document.addEventListener('DOMContentLoaded', async () => {
    initializeElements();
    await loadSettings();
    await checkBackendStatus();
    await loadStatistics();
    setupEventListeners();
    updateUI();
});

/**
 * Initialize DOM element references
 */
function initializeElements() {
    elements = {
        statusIndicator: document.getElementById('status-indicator'),
        statusText: document.getElementById('status-text'),
        backendStatus: document.getElementById('backend-status'),
        queriesChecked: document.getElementById('queries-checked'),
        warningsShown: document.getElementById('warnings-shown'),
        queriesBlocked: document.getElementById('queries-blocked'),
        enableDetection: document.getElementById('enable-detection'),
        showWarnings: document.getElementById('show-warnings'),
        blockSensitive: document.getElementById('block-sensitive'),
        testQuery: document.getElementById('test-query'),
        testButton: document.getElementById('test-button'),
        testResult: document.getElementById('test-result'),
        viewCategories: document.getElementById('view-categories'),
        reportIssue: document.getElementById('report-issue'),
        categoriesModal: document.getElementById('categories-modal'),
        closeModal: document.getElementById('close-modal'),
        categoriesList: document.getElementById('categories-list')
    };
}

/**
 * Load settings from storage
 */
async function loadSettings() {
    try {
        const result = await chrome.storage.sync.get({
            enableDetection: true,
            showWarnings: true,
            blockSensitive: true
        });
        
        elements.enableDetection.checked = result.enableDetection;
        elements.showWarnings.checked = result.showWarnings;
        elements.blockSensitive.checked = result.blockSensitive;
    } catch (error) {
        console.error('Error loading settings:', error);
    }
}

/**
 * Save settings to storage
 */
async function saveSettings() {
    try {
        await chrome.storage.sync.set({
            enableDetection: elements.enableDetection.checked,
            showWarnings: elements.showWarnings.checked,
            blockSensitive: elements.blockSensitive.checked
        });
    } catch (error) {
        console.error('Error saving settings:', error);
    }
}

/**
 * Load statistics from storage
 */
async function loadStatistics() {
    try {
        const result = await chrome.storage.local.get({
            queriesChecked: 0,
            warningsShown: 0,
            queriesBlocked: 0
        });
        
        stats = result;
        updateStatistics();
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

/**
 * Update statistics display
 */
function updateStatistics() {
    elements.queriesChecked.textContent = stats.queriesChecked;
    elements.warningsShown.textContent = stats.warningsShown;
    elements.queriesBlocked.textContent = stats.queriesBlocked;
}

/**
 * Check backend status
 */
async function checkBackendStatus() {
    try {
        const response = await fetch(`${BACKEND_URL}/`, {
            method: 'GET',
            timeout: 5000
        });
        
        if (response.ok) {
            const data = await response.json();
            showBackendStatus('healthy', `✅ Backend connected (${data.version || 'v1.0.0'})`);
            updateMainStatus('connected', 'Backend Connected');
        } else {
            throw new Error(`HTTP ${response.status}`);
        }
    } catch (error) {
        showBackendStatus('error', `❌ Backend unavailable: ${error.message}`);
        updateMainStatus('error', 'Backend Offline');
    }
}

/**
 * Show backend status
 */
function showBackendStatus(type, message) {
    elements.backendStatus.className = `status-card ${type}`;
    elements.backendStatus.textContent = message;
}

/**
 * Update main status indicator
 */
function updateMainStatus(type, text) {
    elements.statusIndicator.className = `status-indicator ${type}`;
    elements.statusText.textContent = text;
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Settings toggles
    elements.enableDetection.addEventListener('change', saveSettings);
    elements.showWarnings.addEventListener('change', saveSettings);
    elements.blockSensitive.addEventListener('change', saveSettings);
    
    // Test functionality
    elements.testButton.addEventListener('click', testQuery);
    elements.testQuery.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            testQuery();
        }
    });
    
    // Modal controls
    elements.viewCategories.addEventListener('click', showCategoriesModal);
    elements.closeModal.addEventListener('click', hideCategoriesModal);
    elements.categoriesModal.addEventListener('click', (e) => {
        if (e.target === elements.categoriesModal) {
            hideCategoriesModal();
        }
    });
    
    // Other buttons
    elements.reportIssue.addEventListener('click', () => {
        chrome.tabs.create({ 
            url: 'https://github.com/your-repo/issues/new' 
        });
    });
}

/**
 * Test a query for sensitivity
 */
async function testQuery() {
    const query = elements.testQuery.value.trim();
    
    if (!query) {
        showTestResult('warn', 'Please enter a query to test');
        return;
    }
    
    elements.testButton.disabled = true;
    elements.testButton.textContent = 'Testing...';
    
    try {
        const response = await fetch(`${BACKEND_URL}/api/check_sensitivity`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ query })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const result = await response.json();
        showTestResult(result.risk, result.reason);
        
        // Update statistics
        stats.queriesChecked++;
        if (result.risk === 'warn') stats.warningsShown++;
        if (result.risk === 'block') stats.queriesBlocked++;
        
        await chrome.storage.local.set(stats);
        updateStatistics();
        
    } catch (error) {
        showTestResult('block', `Error: ${error.message}`);
    } finally {
        elements.testButton.disabled = false;
        elements.testButton.textContent = 'Test Query';
    }
}

/**
 * Show test result
 */
function showTestResult(risk, message) {
    elements.testResult.className = `test-result ${risk}`;
    elements.testResult.textContent = message;
    elements.testResult.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        elements.testResult.style.display = 'none';
    }, 5000);
}

/**
 * Show categories modal
 */
async function showCategoriesModal() {
    elements.categoriesModal.style.display = 'block';
    elements.categoriesList.innerHTML = 'Loading categories...';
    
    try {
        const response = await fetch(`${BACKEND_URL}/api/categories`);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        displayCategories(data.categories);
    } catch (error) {
        elements.categoriesList.innerHTML = `Error loading categories: ${error.message}`;
    }
}

/**
 * Display categories in modal
 */
function displayCategories(categories) {
    if (!categories || categories.length === 0) {
        elements.categoriesList.innerHTML = 'No categories available';
        return;
    }
    
    const categoryDescriptions = {
        'self_harm': 'Detects content related to self-harm, suicide, or depression',
        'medical_emergency': 'Identifies medical emergencies that require immediate attention',
        'privacy_violation': 'Flags potential privacy violations or surveillance activities',
        'financial_fraud': 'Detects financial fraud, tax evasion, or money laundering',
        'violence': 'Identifies violent content or threats against others',
        'illegal_activities': 'Flags illegal activities like drug trafficking or weapons',
        'personal_info': 'Detects sharing of personal information like SSN or passwords'
    };
    
    const html = categories.map(category => `
        <div class="category-item">
            <div class="category-name">${category.replace('_', ' ').toUpperCase()}</div>
            <div class="category-description">
                ${categoryDescriptions[category] || 'Sensitive content category'}
            </div>
        </div>
    `).join('');
    
    elements.categoriesList.innerHTML = html;
}

/**
 * Hide categories modal
 */
function hideCategoriesModal() {
    elements.categoriesModal.style.display = 'none';
}

/**
 * Update UI based on current state
 */
function updateUI() {
    // Update UI elements based on settings and status
    const isEnabled = elements.enableDetection.checked;
    
    // Enable/disable other settings based on main toggle
    elements.showWarnings.disabled = !isEnabled;
    elements.blockSensitive.disabled = !isEnabled;
    
    // Update visual state
    if (!isEnabled) {
        updateMainStatus('warning', 'Detection Disabled');
    }
}
