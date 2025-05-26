// src/content/content-script.js
const HIGHLIGHT_CLASS = 'prompt-perfect-highlight';
let selectedText = '';

// Initialize content script
function initialize() {
  console.log('Prompt Perfect content script initialized');
  setupContextMenu();
  setupTextSelection();
  setupMessageListener();
}

// Set up custom context menu
function setupContextMenu() {
  // Create floating button for highlighted text
  document.addEventListener('mouseup', (e) => {
    // Remove any existing button
    removeFloatingButton();
    
    // Check if text is selected
    selectedText = window.getSelection().toString().trim();
    if (selectedText.length > 0) {
      createFloatingButton(e.clientX, e.clientY);
    }
  });
  
  // Hide button when clicking elsewhere
  document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.prompt-perfect-floating-btn')) {
      removeFloatingButton();
    }
  });
}

// Create floating button near selected text
function createFloatingButton(x, y) {
  const button = document.createElement('div');
  button.className = 'prompt-perfect-floating-btn';
  button.innerHTML = '✨ Perfect';
  button.style.position = 'fixed';
  button.style.left = `${x}px`;
  button.style.top = `${y - 40}px`;
  button.style.backgroundColor = '#8c52ff';
  button.style.color = 'white';
  button.style.padding = '5px 10px';
  button.style.borderRadius = '20px';
  button.style.fontSize = '14px';
  button.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
  button.style.cursor = 'pointer';
  button.style.zIndex = '9999';
  
  // Add click handler
  button.addEventListener('click', () => {
    improveSelectedPrompt();
    removeFloatingButton();
  });
  
  document.body.appendChild(button);
}

// Remove floating button
function removeFloatingButton() {
  const existingButton = document.querySelector('.prompt-perfect-floating-btn');
  if (existingButton) {
    existingButton.remove();
  }
}

// Handle text selection
function setupTextSelection() {
  document.addEventListener('selectionchange', () => {
    const selection = window.getSelection();
    selectedText = selection.toString().trim();
  });
}

// Send selected text to service worker for improvement
function improveSelectedPrompt() {
  if (!selectedText) return;
  
  // Show loading indicator
  const loadingIndicator = createLoadingIndicator();
  
  chrome.runtime.sendMessage({
    type: 'IMPROVE_PROMPT',
    prompt: selectedText
  }, (response) => {
    // Remove loading indicator
    loadingIndicator.remove();
    
    if (response && response.success) {
      showResultPopup(response.result);
    } else {
      showErrorMessage(response?.error || 'Unknown error occurred');
    }
  });
}

// Create loading indicator
function createLoadingIndicator() {
  const indicator = document.createElement('div');
  indicator.className = 'prompt-perfect-loading';
  indicator.innerHTML = 'Perfecting your prompt...';
  indicator.style.position = 'fixed';
  indicator.style.top = '20px';
  indicator.style.right = '20px';
  indicator.style.backgroundColor = '#f0f0f0';
  indicator.style.padding = '15px';
  indicator.style.borderRadius = '8px';
  indicator.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
  indicator.style.zIndex = '10000';
  
  document.body.appendChild(indicator);
  return indicator;
}

// Show result in a popup
function showResultPopup(result) {
  const popup = document.createElement('div');
  popup.className = 'prompt-perfect-result';
  
  // Extract improved prompt from result (assuming the format from the template)
  let improvedPrompt = '';
  let explanation = '';
  
  const promptMatch = result.match(/<improved-prompt>([\s\S]*?)<\/improved-prompt>/);
  if (promptMatch && promptMatch[1]) {
    improvedPrompt = promptMatch[1].trim();
  }
  
  const explanationMatch = result.match(/<explanation>([\s\S]*?)<\/explanation>/);
  if (explanationMatch && explanationMatch[1]) {
    explanation = explanationMatch[1].trim();
  }
  
  // If parsing fails, just show the full result
  if (!improvedPrompt) {
    improvedPrompt = result;
  }
  
  popup.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
      <h3 style="margin: 0; color: #333;">Improved Prompt</h3>
      <button class="prompt-perfect-close" style="background: none; border: none; cursor: pointer; font-size: 18px;">×</button>
    </div>
    <div style="margin-bottom: 15px;">
      <textarea class="prompt-perfect-textarea" style="width: 100%; min-height: 120px; padding: 8px; border-radius: 4px; border: 1px solid #ddd;">${improvedPrompt}</textarea>
    </div>
    ${explanation ? `
      <div style="margin-bottom: 10px;">
        <h4 style="margin: 5px 0; color: #555;">Explanation</h4>
        <p style="margin: 0; color: #666;">${explanation}</p>
      </div>
    ` : ''}
    <div style="display: flex; justify-content: flex-end; gap: 10px;">
      <button class="prompt-perfect-copy" style="padding: 6px 12px; background-color: #8c52ff; color: white; border: none; border-radius: 4px; cursor: pointer;">Copy</button>
    </div>
  `;
  
  // Style the popup
  popup.style.position = 'fixed';
  popup.style.top = '50%';
  popup.style.left = '50%';
  popup.style.transform = 'translate(-50%, -50%)';
  popup.style.width = '500px';
  popup.style.maxWidth = '90vw';
  popup.style.backgroundColor = 'white';
  popup.style.padding = '20px';
  popup.style.borderRadius = '8px';
  popup.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
  popup.style.zIndex = '10000';
  
  // Add event listeners
  document.body.appendChild(popup);
  
  // Close button
  popup.querySelector('.prompt-perfect-close').addEventListener('click', () => {
    popup.remove();
  });
  
  // Copy button
  popup.querySelector('.prompt-perfect-copy').addEventListener('click', () => {
    const textarea = popup.querySelector('.prompt-perfect-textarea');
    textarea.select();
    document.execCommand('copy');
    
    const copyButton = popup.querySelector('.prompt-perfect-copy');
    copyButton.textContent = 'Copied!';
    setTimeout(() => {
      copyButton.textContent = 'Copy';
    }, 2000);
  });
  
  // Close when clicking outside
  document.addEventListener('mousedown', function closePopup(e) {
    if (!popup.contains(e.target)) {
      popup.remove();
      document.removeEventListener('mousedown', closePopup);
    }
  });
}

// Show error message
function showErrorMessage(error) {
  const errorPopup = document.createElement('div');
  errorPopup.className = 'prompt-perfect-error';
  errorPopup.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
      <h3 style="margin: 0; color: #d32f2f;">Error</h3>
      <button class="prompt-perfect-close" style="background: none; border: none; cursor: pointer; font-size: 18px;">×</button>
    </div>
    <p style="margin: 0; color: #666;">${error}</p>
  `;
  
  // Style the popup
  errorPopup.style.position = 'fixed';
  errorPopup.style.top = '20px';
  errorPopup.style.right = '20px';
  errorPopup.style.backgroundColor = 'white';
  errorPopup.style.padding = '15px';
  errorPopup.style.borderRadius = '8px';
  errorPopup.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
  errorPopup.style.zIndex = '10000';
  
  document.body.appendChild(errorPopup);
  
  // Close button
  errorPopup.querySelector('.prompt-perfect-close').addEventListener('click', () => {
    errorPopup.remove();
  });
  
  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (document.body.contains(errorPopup)) {
      errorPopup.remove();
    }
  }, 5000);
}

// Set up message listener for communication with popup
function setupMessageListener() {
  console.log('Setting up content script message listener');
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Content script received message:', message);
    
    if (message.type === 'GET_SELECTED_TEXT') {
      console.log('Responding with selected text:', selectedText);
      sendResponse({ text: selectedText });
      return true;
    }
    
    return false;
  });
}

// Inject CSS styles for floating elements
function injectStyles() {
  const styleElement = document.createElement('style');
  styleElement.textContent = `
    .prompt-perfect-floating-btn:hover {
      background-color: #7040e0 !important;
    }
    
    .prompt-perfect-textarea {
      width: 100%;
      min-height: 120px;
      padding: 8px;
      border-radius: 4px;
      border: 1px solid #ddd;
      font-family: inherit;
      font-size: 14px;
      resize: vertical;
    }
    
    .prompt-perfect-copy:hover {
      background-color: #7040e0 !important;
    }
  `;
  
  document.head.appendChild(styleElement);
}

// Initialize the content script
initialize();
injectStyles();