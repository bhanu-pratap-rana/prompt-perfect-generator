// src/utils/security-utils.js
// Sanitize user input to prevent XSS
function sanitizeInput(input) {
    if (typeof input !== 'string') return input;
    
    return input
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
  
  // Validate API keys format
  function validateApiKey(apiKey, provider) {
    if (typeof apiKey !== 'string' || !apiKey.trim()) {
      return false;
    }
    
    const patterns = {
      openai: /^sk-[a-zA-Z0-9]{32,}$/,
      groq: /^gsk_[a-zA-Z0-9]{32,}$/,
      cohere: /^[a-zA-Z0-9]{32,}$/
    };
    
    return patterns[provider] ? patterns[provider].test(apiKey) : apiKey.length >= 20;
  }
  
  // Validate URLs
  function validateUrl(url) {
    try {
      const parsedUrl = new URL(url);
      return ['http:', 'https:'].includes(parsedUrl.protocol);
    } catch (e) {
      return false;
    }
  }
  
  // API key obfuscation for storage
  // Note: This is not secure encryption, just simple obfuscation
  function obfuscateApiKey(apiKey) {
    // Simple XOR with a fixed key - in production, use more secure methods
    const fixedKey = 'PromptPerfect2023';
    let obfuscated = '';
    
    for (let i = 0; i < apiKey.length; i++) {
      const keyChar = fixedKey[i % fixedKey.length].charCodeAt(0);
      const inputChar = apiKey.charCodeAt(i);
      obfuscated += String.fromCharCode(inputChar ^ keyChar);
    }
    
    return btoa(obfuscated);
  }
  
  // De-obfuscate API key for use
  function deobfuscateApiKey(obfuscatedKey) {
    try {
      const fixedKey = 'PromptPerfect2023';
      const decoded = atob(obfuscatedKey);
      let originalKey = '';
      
      for (let i = 0; i < decoded.length; i++) {
        const keyChar = fixedKey[i % fixedKey.length].charCodeAt(0);
        const obfuscatedChar = decoded.charCodeAt(i);
        originalKey += String.fromCharCode(obfuscatedChar ^ keyChar);
      }
      
      return originalKey;
    } catch (e) {
      console.error('Error deobfuscating API key:', e);
      return '';
    }
  }
  
  // Safe JSON parsing
  function safeJsonParse(jsonString, fallback = {}) {
    try {
      return JSON.parse(jsonString);
    } catch (e) {
      console.error('Error parsing JSON:', e);
      return fallback;
    }
  }
  
  export {
    sanitizeInput,
    validateApiKey,
    validateUrl,
    obfuscateApiKey,
    deobfuscateApiKey,
    safeJsonParse
  };