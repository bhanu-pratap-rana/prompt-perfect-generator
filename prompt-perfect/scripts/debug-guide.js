// scripts/debug-guide.js
/**
 * Prompt Perfect - Debugging Guide
 * 
 * Common Issues and Solutions:
 * 
 * 1. Service Worker Debugging
 *    - Service workers run in a different context and can be challenging to debug
 *    - To debug service workers:
 *      a. Open Chrome and navigate to chrome://extensions
 *      b. Find your extension and click "background page" under "Inspect views"
 *      c. Use the DevTools console to view logs and debug
 *    - Add extensive logging in service-worker.js using console.log()
 *    - Test service worker in isolation via chrome://service-worker-internals
 * 
 * 2. Content Script Issues
 *    - Content scripts run in the webpage context but have limited access
 *    - Debug content scripts using the DevTools on any page where they run
 *    - Check for conflicts with page scripts or CSP restrictions
 * 
 * 3. Manifest V3 Limitations
 *    - Service workers are terminated when inactive (unlike background pages)
 *    - Use chrome.alarms API for periodic tasks
 *    - Use chrome.storage for persisting data between service worker restarts
 * 
 * 4. API Key Security
 *    - Never commit API keys to your repository
 *    - Store keys in chrome.storage.local with basic obfuscation
 *    - Consider using OAuth flows for safer auth
 * 
 * 5. LangChain Integration Issues
 *    - Ensure LangChain modules are properly imported with correct paths
 *    - Some LangChain features may require polyfills in extension context
 *    - Check for version compatibility between LangChain packages
 * 
 * 6. CSP (Content Security Policy) Errors
 *    - Extensions have strict CSP rules that may block some resources
 *    - Add necessary origins to manifest.json's permissions or host_permissions
 *    - Check console for CSP violation messages
 * 
 * 7. Performance Issues
 *    - Use the chrome.storage API for caching results
 *    - Implement request throttling for API calls
 *    - Optimize document processing by chunking large documents
 */

// Enable debugging mode
function enableDebugMode() {
    chrome.storage.local.set({ DEBUG_MODE: true });
    console.log('Debug mode enabled');
  }
  
  // Disable debugging mode
  function disableDebugMode() {
    chrome.storage.local.set({ DEBUG_MODE: false });
    console.log('Debug mode disabled');
  }
  
  // Get current debug logs
  async function getDebugLogs() {
    const logs = await chrome.storage.local.get('DEBUG_LOGS');
    return logs.DEBUG_LOGS || [];
  }
  
  // Clear debug logs
  function clearDebugLogs() {
    chrome.storage.local.remove('DEBUG_LOGS');
    console.log('Debug logs cleared');
  }
  
  // Export debug utility functions
  module.exports = {
    enableDebugMode,
    disableDebugMode,
    getDebugLogs,
    clearDebugLogs
  };