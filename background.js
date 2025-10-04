/**
 * Background script (Service Worker) for LLM Sensitive Query Detector
 * Handles extension lifecycle, messaging, and background tasks
 */

// Configuration
const BACKEND_URL = 'http://127.0.0.1:5000';

// Extension state
let isEnabled = true;
let backendHealthy = false;

/**
 * Initialize the extension
 */
chrome.runtime.onInstalled.addListener(async (details) => {
    console.log('LLM Sensitive Query Detector installed:', details.reason);
    
    // Set default settings
    await chrome.storage.sync.set({
        enableDetection: true,
        showWarnings: true,
        blockSensitive: true
    });
    
    // Initialize statistics
    await chrome.storage.local.set({
        queriesChecked: 0,
        warningsShown: 0,
        queriesBlocked: 0
    });
    
    // Check backend health
    checkBackendHealth();
    
    // Set up periodic health checks
    chrome.alarms.create('healthCheck', { periodInMinutes: 5 });
});

/**
 * Handle extension startup
 */
chrome.runtime.onStartup.addListener(() => {
    console.log('LLM Sensitive Query Detector started');
    checkBackendHealth();
});

/**
 * Handle alarm events
 */
chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'healthCheck') {
        checkBackendHealth();
    }
});

/**
 * Handle messages from content scripts and popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.type) {
        case 'CHECK_SENSITIVITY':
            handleSensitivityCheck(message.data, sendResponse);
            return true; // Keep message channel open for async response
            
        case 'GET_SETTINGS':
            handleGetSettings(sendResponse);
            return true;
            
        case 'UPDATE_STATS':
            handleUpdateStats(message.data);
            break;
            
        case 'GET_BACKEND_STATUS':
            sendResponse({ healthy: backendHealthy });
            break;
            
        default:
            console.warn('Unknown message type:', message.type);
    }
});

/**
 * Check backend health
 */
async function checkBackendHealth() {
    try {
        const response = await fetch(`${BACKEND_URL}/`, {
            method: 'GET',
            signal: AbortSignal.timeout(5000) // 5 second timeout
        });
        
        if (response.ok) {
            backendHealthy = true;
            updateBadge('healthy');
            console.log('Backend health check: OK');
        } else {
            throw new Error(`HTTP ${response.status}`);
        }
    } catch (error) {
        backendHealthy = false;
        updateBadge('error');
        console.warn('Backend health check failed:', error.message);
    }
}

/**
 * Handle sensitivity check requests
 */
async function handleSensitivityCheck(data, sendResponse) {
    try {
        // Check if detection is enabled
        const settings = await chrome.storage.sync.get(['enableDetection']);
        if (!settings.enableDetection) {
            sendResponse({ risk: 'allow', reason: 'Detection disabled' });
            return;
        }
        
        // Check backend health first
        if (!backendHealthy) {
            sendResponse({ 
                risk: 'allow', 
                reason: 'Backend unavailable - allowing query',
                error: 'Backend offline'
            });
            return;
        }
        
        // Make request to backend
        const response = await fetch(`${BACKEND_URL}/api/check_sensitivity`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ query: data.query }),
            signal: AbortSignal.timeout(3000) // 3 second timeout
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const result = await response.json();
        
        // Update statistics
        await updateStatistics(result.risk);
        
        sendResponse(result);
        
    } catch (error) {
        console.error('Sensitivity check error:', error);
        sendResponse({ 
            risk: 'allow', 
            reason: 'Error checking sensitivity - allowing query',
            error: error.message
        });
    }
}

/**
 * Handle get settings requests
 */
async function handleGetSettings(sendResponse) {
    try {
        const settings = await chrome.storage.sync.get({
            enableDetection: true,
            showWarnings: true,
            blockSensitive: true
        });
        sendResponse(settings);
    } catch (error) {
        console.error('Error getting settings:', error);
        sendResponse({
            enableDetection: true,
            showWarnings: true,
            blockSensitive: true
        });
    }
}

/**
 * Handle statistics updates
 */
async function handleUpdateStats(data) {
    try {
        const current = await chrome.storage.local.get({
            queriesChecked: 0,
            warningsShown: 0,
            queriesBlocked: 0
        });
        
        const updated = {
            queriesChecked: current.queriesChecked + (data.queriesChecked || 0),
            warningsShown: current.warningsShown + (data.warningsShown || 0),
            queriesBlocked: current.queriesBlocked + (data.queriesBlocked || 0)
        };
        
        await chrome.storage.local.set(updated);
    } catch (error) {
        console.error('Error updating statistics:', error);
    }
}

/**
 * Update statistics based on risk level
 */
async function updateStatistics(risk) {
    try {
        const current = await chrome.storage.local.get({
            queriesChecked: 0,
            warningsShown: 0,
            queriesBlocked: 0
        });
        
        const updated = {
            queriesChecked: current.queriesChecked + 1,
            warningsShown: current.warningsShown + (risk === 'warn' ? 1 : 0),
            queriesBlocked: current.queriesBlocked + (risk === 'block' ? 1 : 0)
        };
        
        await chrome.storage.local.set(updated);
    } catch (error) {
        console.error('Error updating statistics:', error);
    }
}

/**
 * Update extension badge
 */
function updateBadge(status) {
    switch (status) {
        case 'healthy':
            chrome.action.setBadgeText({ text: '' });
            chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' });
            chrome.action.setTitle({ title: 'LLM Query Guard - Active' });
            break;
            
        case 'error':
            chrome.action.setBadgeText({ text: '!' });
            chrome.action.setBadgeBackgroundColor({ color: '#F44336' });
            chrome.action.setTitle({ title: 'LLM Query Guard - Backend Offline' });
            break;
            
        case 'disabled':
            chrome.action.setBadgeText({ text: 'OFF' });
            chrome.action.setBadgeBackgroundColor({ color: '#9E9E9E' });
            chrome.action.setTitle({ title: 'LLM Query Guard - Disabled' });
            break;
    }
}

/**
 * Handle tab updates to inject content script if needed
 */
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        // Check if this is a relevant page (LLM/chat websites)
        const relevantDomains = [
            'chat.openai.com',
            'claude.ai',
            'bard.google.com',
            'bing.com',
            'perplexity.ai',
            'character.ai',
            'poe.com'
        ];
        
        const isRelevant = relevantDomains.some(domain => 
            tab.url.includes(domain)
        );
        
        if (isRelevant) {
            console.log('Detected LLM website:', tab.url);
            // Content script is already injected via manifest
            // Could send a message to content script here if needed
        }
    }
});

/**
 * Handle settings changes
 */
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync' && changes.enableDetection) {
        isEnabled = changes.enableDetection.newValue;
        updateBadge(isEnabled ? (backendHealthy ? 'healthy' : 'error') : 'disabled');
    }
});

// Initialize on script load
checkBackendHealth();
