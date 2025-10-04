/**
 * Content script for LLM Sensitive Query Detector
 * Intercepts user input in text areas and input fields
 * Communicates with Flask backend to check for sensitive content
 */

// Configuration
const BACKEND_URL = 'http://127.0.0.1:5000';
const CHECK_DELAY = 500; // ms delay before checking (debounce)

// State management
let isCheckingQuery = false;
let currentWarningBanner = null;
let lastCheckedQuery = '';
let checkTimeout = null;

// Common selectors for LLM/chat input fields
const INPUT_SELECTORS = [
    'textarea[placeholder*="message"]',
    'textarea[placeholder*="question"]', 
    'textarea[placeholder*="ask"]',
    'textarea[placeholder*="chat"]',
    'textarea[placeholder*="prompt"]',
    'input[placeholder*="message"]',
    'input[placeholder*="question"]',
    'input[placeholder*="ask"]',
    'input[placeholder*="chat"]',
    'input[placeholder*="prompt"]',
    '[contenteditable="true"]',
    'textarea',
    'input[type="text"]'
];

/**
 * Initialize the content script
 */
function initialize() {
    console.log('LLM Sensitive Query Detector: Content script loaded');
    
    // Add event listeners for input detection
    addInputListeners();
    
    // Monitor for dynamically added elements
    observeDOM();
}

/**
 * Add event listeners to detect user input
 */
function addInputListeners() {
    // Listen for keydown events (Enter key)
    document.addEventListener('keydown', handleKeyDown, true);
    
    // Listen for input events (typing)
    document.addEventListener('input', handleInput, true);
    
    // Listen for form submissions
    document.addEventListener('submit', handleFormSubmit, true);
    
    // Listen for button clicks that might submit queries
    document.addEventListener('click', handleClick, true);
}

/**
 * Handle keydown events
 */
async function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        const activeElement = document.activeElement;
        if (isRelevantInputElement(activeElement)) {
            const query = getElementValue(activeElement);
            if (query && query.trim()) {
                const shouldPrevent = await checkQuerySensitivity(query, event);
                if (shouldPrevent) {
                    event.preventDefault();
                    event.stopPropagation();
                }
            }
        }
    }
}

/**
 * Handle input events (typing)
 */
function handleInput(event) {
    const element = event.target;
    if (isRelevantInputElement(element)) {
        const query = getElementValue(element);
        
        // Debounce the check
        if (checkTimeout) {
            clearTimeout(checkTimeout);
        }
        
        checkTimeout = setTimeout(() => {
            if (query && query.trim() && query !== lastCheckedQuery) {
                checkQuerySensitivity(query);
            }
        }, CHECK_DELAY);
    }
}

/**
 * Handle form submissions
 */
async function handleFormSubmit(event) {
    const form = event.target;
    const inputs = form.querySelectorAll(INPUT_SELECTORS.join(', '));
    
    for (const input of inputs) {
        const query = getElementValue(input);
        if (query && query.trim()) {
            const shouldPrevent = await checkQuerySensitivity(query, event);
            if (shouldPrevent) {
                event.preventDefault();
                event.stopPropagation();
                return;
            }
        }
    }
}

/**
 * Handle button clicks
 */
async function handleClick(event) {
    const button = event.target;
    
    // Check if this looks like a submit button
    if (isSubmitButton(button)) {
        // Find nearby input fields
        const container = button.closest('form') || button.closest('div') || document;
        const inputs = container.querySelectorAll(INPUT_SELECTORS.join(', '));
        
        for (const input of inputs) {
            const query = getElementValue(input);
            if (query && query.trim()) {
                const shouldPrevent = await checkQuerySensitivity(query, event);
                if (shouldPrevent) {
                    event.preventDefault();
                    event.stopPropagation();
                    return;
                }
            }
        }
    }
}

/**
 * Check if an element is a relevant input element
 */
function isRelevantInputElement(element) {
    if (!element) return false;
    
    const tagName = element.tagName.toLowerCase();
    const type = element.type?.toLowerCase();
    
    // Check for textarea
    if (tagName === 'textarea') return true;
    
    // Check for text input
    if (tagName === 'input' && (type === 'text' || type === 'search' || !type)) return true;
    
    // Check for contenteditable
    if (element.contentEditable === 'true') return true;
    
    return false;
}

/**
 * Check if a button looks like a submit button
 */
function isSubmitButton(element) {
    if (!element) return false;
    
    const tagName = element.tagName.toLowerCase();
    const type = element.type?.toLowerCase();
    const text = element.textContent?.toLowerCase() || '';
    const ariaLabel = element.getAttribute('aria-label')?.toLowerCase() || '';
    
    // Check button type
    if (tagName === 'button' && (type === 'submit' || !type)) return true;
    if (tagName === 'input' && type === 'submit') return true;
    
    // Check button text/labels
    const submitKeywords = ['send', 'submit', 'ask', 'chat', 'go', 'search', 'enter'];
    return submitKeywords.some(keyword => 
        text.includes(keyword) || ariaLabel.includes(keyword)
    );
}

/**
 * Get the value from an input element
 */
function getElementValue(element) {
    if (!element) return '';
    
    if (element.contentEditable === 'true') {
        return element.textContent || element.innerText || '';
    }
    
    return element.value || '';
}

/**
 * Check query sensitivity with backend
 */
async function checkQuerySensitivity(query, event = null) {
    if (isCheckingQuery || !query || !query.trim()) {
        return false;
    }
    
    isCheckingQuery = true;
    lastCheckedQuery = query;
    
    try {
        const response = await fetch(`${BACKEND_URL}/api/check_sensitivity`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query: query.trim() })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.risk === 'warn' || result.risk === 'block') {
            showWarningBanner(result, query);
            return result.risk === 'block';
        } else {
            hideWarningBanner();
            return false;
        }
        
    } catch (error) {
        console.warn('LLM Sensitive Query Detector: Backend not reachable:', error);
        return false;
    } finally {
        isCheckingQuery = false;
    }
}

/**
 * Show warning banner to user
 */
function showWarningBanner(result, query) {
    // Remove existing banner
    hideWarningBanner();
    
    const banner = document.createElement('div');
    banner.id = 'llm-sensitivity-warning';
    banner.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 999999;
        max-width: 400px;
        padding: 15px;
        background: ${result.risk === 'block' ? '#ff4444' : '#ffaa00'};
        color: white;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
        font-weight: 500;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        border: 2px solid ${result.risk === 'block' ? '#cc0000' : '#cc8800'};
        animation: slideIn 0.3s ease-out;
    `;
    
    banner.innerHTML = `
        <div style="display: flex; align-items: flex-start; gap: 10px;">
            <div style="font-size: 18px;">⚠️</div>
            <div style="flex: 1;">
                <div style="font-weight: bold; margin-bottom: 5px;">
                    ${result.risk === 'block' ? 'Query Blocked' : 'Sensitive Content Warning'}
                </div>
                <div style="margin-bottom: 10px; line-height: 1.4;">
                    ${result.reason}
                </div>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                    ${result.risk === 'warn' ? `
                        <button id="proceed-anyway" style="
                            background: rgba(255,255,255,0.2);
                            border: 1px solid rgba(255,255,255,0.3);
                            color: white;
                            padding: 6px 12px;
                            border-radius: 4px;
                            cursor: pointer;
                            font-size: 12px;
                        ">Proceed Anyway</button>
                    ` : ''}
                    <button id="dismiss-warning" style="
                        background: rgba(255,255,255,0.2);
                        border: 1px solid rgba(255,255,255,0.3);
                        color: white;
                        padding: 6px 12px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 12px;
                    ">Dismiss</button>
                </div>
            </div>
        </div>
    `;
    
    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(banner);
    currentWarningBanner = banner;
    
    // Add event listeners
    const proceedBtn = banner.querySelector('#proceed-anyway');
    const dismissBtn = banner.querySelector('#dismiss-warning');
    
    if (proceedBtn) {
        proceedBtn.addEventListener('click', () => {
            hideWarningBanner();
            // Allow the original action to proceed
        });
    }
    
    if (dismissBtn) {
        dismissBtn.addEventListener('click', hideWarningBanner);
    }
    
    // Auto-dismiss after 10 seconds
    setTimeout(hideWarningBanner, 10000);
}

/**
 * Hide warning banner
 */
function hideWarningBanner() {
    if (currentWarningBanner) {
        currentWarningBanner.remove();
        currentWarningBanner = null;
    }
}

/**
 * Observe DOM changes to handle dynamically added elements
 */
function observeDOM() {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        // Check if new input elements were added
                        const inputs = node.querySelectorAll?.(INPUT_SELECTORS.join(', '));
                        if (inputs?.length > 0) {
                            console.log('LLM Sensitive Query Detector: New input elements detected');
                        }
                    }
                });
            }
        });
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
} else {
    initialize();
}
