// src/popup/popup.js
// Tab switching functionality
document.querySelectorAll('.tab-btn').forEach(button => {
    button.addEventListener('click', () => {
      console.log('Tab clicked:', button.getAttribute('data-tab'));
      // Update active tab button
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
      });
      button.classList.add('active');
      
      // Show selected tab content
      const tabId = button.getAttribute('data-tab');
      document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
      });
      document.getElementById(`${tabId}-tab`).classList.add('active');
    });
  });
  
  // Load API keys from storage when popup opens
  document.addEventListener('DOMContentLoaded', async () => {
    console.log('Popup DOM loaded');
    try {
      const result = await chrome.storage.local.get([
        'OPENAI_API_KEY',
        'GROQ_API_KEY',
        'COHERE_API_KEY'
      ]);
      
      console.log('API keys loaded from storage');
      
      if (result.OPENAI_API_KEY) {
        document.getElementById('openai-key').value = result.OPENAI_API_KEY;
      }
      
      if (result.GROQ_API_KEY) {
        document.getElementById('groq-key').value = result.GROQ_API_KEY;
      }
      
      if (result.COHERE_API_KEY) {
        document.getElementById('cohere-key').value = result.COHERE_API_KEY;
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      showSettingsStatus('Error loading settings', true);
    }
  });
  
  // Save API keys
  document.getElementById('save-settings-btn').addEventListener('click', async () => {
    console.log('Save settings button clicked');
    const openaiKey = document.getElementById('openai-key').value.trim();
    const groqKey = document.getElementById('groq-key').value.trim();
    const cohereKey = document.getElementById('cohere-key').value.trim();
    
    try {
      await chrome.storage.local.set({
        OPENAI_API_KEY: openaiKey,
        GROQ_API_KEY: groqKey,
        COHERE_API_KEY: cohereKey
      });
      
      console.log('API keys saved to storage');
      showSettingsStatus('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      showSettingsStatus('Error saving settings', true);
    }
  });
  
  // Clear cache
  document.getElementById('clear-cache-btn').addEventListener('click', async () => {
    console.log('Clear cache button clicked');
    try {
      const response = await chrome.runtime.sendMessage({ type: 'CLEAR_CACHE' });
      console.log('Clear cache response:', response);
      
      if (response && response.success) {
        showSettingsStatus('Cache cleared successfully');
      } else {
        showSettingsStatus('Error clearing cache', true);
      }
    } catch (error) {
      console.error('Error clearing cache:', error);
      showSettingsStatus('Error clearing cache', true);
    }
  });
  
  // Show settings status message
  function showSettingsStatus(message, isError = false) {
    console.log('Settings status:', message, 'isError:', isError);
    const statusElement = document.getElementById('settings-status');
    statusElement.textContent = message;
    statusElement.className = isError ? 'error-message' : 'success-message';
    
    // Hide after 3 seconds
    setTimeout(() => {
      statusElement.textContent = '';
      statusElement.className = '';
    }, 3000);
  }
  
  // Get text selection from active tab
  document.getElementById('use-selection').addEventListener('click', async () => {
    console.log('Use selection button clicked');
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      console.log('Current tab:', tab);
      
      const response = await chrome.tabs.sendMessage(tab.id, { type: 'GET_SELECTED_TEXT' });
      console.log('Get selected text response:', response);
      
      if (response && response.text) {
        document.getElementById('prompt-input').value = response.text;
      } else {
        showError('improve-result', 'No text selected on the page');
      }
    } catch (error) {
      console.error('Error getting selected text:', error);
      showError('improve-result', 'Could not get selected text');
    }
  });
  
  // Get current URL
  document.getElementById('use-current-url').addEventListener('click', async () => {
    console.log('Use current URL button clicked');
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      console.log('Current tab URL:', tab.url);
      document.getElementById('url-input').value = tab.url;
    } catch (error) {
      console.error('Error getting current URL:', error);
      showError('extract-result', 'Could not get current URL');
    }
  });
  
  // Improve prompt
  document.getElementById('improve-btn').addEventListener('click', async () => {
    console.log('Improve button clicked');
    const prompt = document.getElementById('prompt-input').value.trim();
    
    if (!prompt) {
      showError('improve-result', 'Please enter a prompt to improve');
      return;
    }
    
    // Show loading indicator
    showLoading('improve-result');
    
    try {
      console.log('Sending improve prompt message with prompt:', prompt);
      const response = await chrome.runtime.sendMessage({
        type: 'IMPROVE_PROMPT',
        prompt
      });
      
      console.log('Improve prompt response:', response);
      
      if (response && response.success) {
        showResult('improve-result', response.result);
      } else {
        showError('improve-result', response?.error || 'Unknown error occurred');
      }
    } catch (error) {
      console.error('Error improving prompt:', error);
      showError('improve-result', 'Communication error with service worker');
    }
  });
  
  // Extract content
  document.getElementById('extract-btn').addEventListener('click', async () => {
    console.log('Extract button clicked');
    const url = document.getElementById('url-input').value.trim();
    
    if (!url) {
      showError('extract-result', 'Please enter a URL to extract content from');
      return;
    }
    
    // Show loading indicator
    showLoading('extract-result');
    
    try {
      console.log('Sending extract content message with URL:', url);
      const response = await chrome.runtime.sendMessage({
        type: 'EXTRACT_CONTENT',
        url
      });
      
      console.log('Extract content response:', response);
      
      if (response && response.success) {
        showResult('extract-result', response.result);
      } else {
        showError('extract-result', response?.error || 'Unknown error occurred');
      }
    } catch (error) {
      console.error('Error extracting content:', error);
      showError('extract-result', 'Communication error with service worker');
    }
  });
  
  // Generate code
  document.getElementById('generate-btn').addEventListener('click', async () => {
    console.log('Generate code button clicked');
    const requirements = document.getElementById('requirements-input').value.trim();
    const language = document.getElementById('language-select').value;
    
    if (!requirements) {
      showError('generate-result', 'Please enter requirements for code generation');
      return;
    }
    
    // Show loading indicator
    showLoading('generate-result');
    
    try {
      console.log('Sending generate code message with requirements:', requirements, 'language:', language);
      const response = await chrome.runtime.sendMessage({
        type: 'GENERATE_CODE',
        requirements,
        language
      });
      
      console.log('Generate code response:', response);
      
      if (response && response.success) {
        showResult('generate-result', response.result);
      } else {
        showError('generate-result', response?.error || 'Unknown error occurred');
      }
    } catch (error) {
      console.error('Error generating code:', error);
      showError('generate-result', 'Communication error with service worker');
    }
  });
  
  // Show loading indicator
  function showLoading(containerId) {
    console.log('Showing loading indicator in container:', containerId);
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    const loader = document.createElement('div');
    loader.className = 'loader';
    container.appendChild(loader);
    container.classList.add('active');
  }
  
  // Show result
  function showResult(containerId, result) {
    console.log('Showing result in container:', containerId);
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    // Clear container
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    
    // Format result as markdown or code
    let formattedResult;
    if (containerId === 'generate-result') {
      // Extract code blocks if present
      const codeBlockMatch = result.match(/```(?:\w+)?\s*([\s\S]*?)```/);
      if (codeBlockMatch && codeBlockMatch[1]) {
        const code = codeBlockMatch[1].trim();
        formattedResult = createCodeElement(code);
      } else {
        formattedResult = createCodeElement(result);
      }
    } else {
      // Format as markdown-style with some basic HTML
      formattedResult = formatMarkdown(result);
    }
    
    // Create header
    const headerDiv = document.createElement('div');
    headerDiv.className = 'result-header';
    
    const heading = document.createElement('h3');
    heading.textContent = 'Result';
    headerDiv.appendChild(heading);
    
    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.setAttribute('data-result', result);
    headerDiv.appendChild(copyBtn);
    
    container.appendChild(headerDiv);
    
    // Create content container
    const contentDiv = document.createElement('div');
    contentDiv.className = 'result-content';
    contentDiv.appendChild(formattedResult);
    container.appendChild(contentDiv);
    
    container.classList.add('active');
    
    // Add copy functionality
    copyBtn.addEventListener('click', (e) => {
      const textToCopy = e.target.getAttribute('data-result');
      navigator.clipboard.writeText(textToCopy);
      
      e.target.textContent = 'Copied!';
      setTimeout(() => {
        e.target.textContent = 'Copy';
      }, 2000);
    });
  }
  
  // Create code element
  function createCodeElement(code) {
    const pre = document.createElement('pre');
    const codeElement = document.createElement('code');
    codeElement.textContent = code;
    pre.appendChild(codeElement);
    return pre;
  }
  
  // Show error message
  function showError(containerId, message) {
    console.log('Showing error in container:', containerId, 'message:', message);
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    container.appendChild(errorDiv);
    container.classList.add('active');
  }
  
  // Format markdown in result
  function formatMarkdown(text) {
    // Extract improved prompt and explanation special format
    const improvedPromptMatch = text.match(/<improved-prompt>([\s\S]*?)<\/improved-prompt>/);
    const explanationMatch = text.match(/<explanation>([\s\S]*?)<\/explanation>/);
    
    if (improvedPromptMatch && explanationMatch) {
      const container = document.createElement('div');
      
      // Create improved prompt section
      const promptDiv = document.createElement('div');
      promptDiv.className = 'improved-prompt';
      
      const promptHeading = document.createElement('h3');
      promptHeading.textContent = 'Improved Prompt';
      promptDiv.appendChild(promptHeading);
      
      const promptTextarea = document.createElement('textarea');
      promptTextarea.className = 'prompt-textarea';
      promptTextarea.setAttribute('readonly', 'true');
      promptTextarea.textContent = improvedPromptMatch[1].trim();
      promptDiv.appendChild(promptTextarea);
      
      // Create explanation section
      const explanationDiv = document.createElement('div');
      explanationDiv.className = 'explanation';
      
      const explanationHeading = document.createElement('h3');
      explanationHeading.textContent = 'Explanation';
      explanationDiv.appendChild(explanationHeading);
      
      const explanationPara = document.createElement('p');
      explanationPara.textContent = explanationMatch[1].trim();
      explanationDiv.appendChild(explanationPara);
      
      // Add both sections to container
      container.appendChild(promptDiv);
      container.appendChild(explanationDiv);
      
      return container;
    }
    
    // Regular markdown processing
    const container = document.createElement('div');
    const processedText = text
      .replace(/```([\s\S]*?)```/g, (match, codeContent) => {
        const pre = document.createElement('pre');
        const code = document.createElement('code');
        code.textContent = codeContent;
        pre.appendChild(code);
        container.appendChild(pre);
        return '';
      })
      .replace(/^### (.*$)/gm, (match, heading) => {
        const h3 = document.createElement('h3');
        h3.textContent = heading;
        container.appendChild(h3);
        return '';
      })
      .replace(/^## (.*$)/gm, (match, heading) => {
        const h2 = document.createElement('h2');
        h2.textContent = heading;
        container.appendChild(h2);
        return '';
      })
      .replace(/^# (.*$)/gm, (match, heading) => {
        const h1 = document.createElement('h1');
        h1.textContent = heading;
        container.appendChild(h1);
        return '';
      });
      
    // Process remaining text
    if (processedText.trim()) {
      const para = document.createElement('p');
      para.textContent = processedText.trim();
      container.appendChild(para);
    }
    
    return container;
  }
  
  // Escape HTML in results
  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
  
  // Initialize the popup when loaded
  console.log('Popup script loaded');