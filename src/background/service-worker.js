// src/background/service-worker.js
import { getLangChain } from '../utils/langchain-setup.js';
import { loadDocument, clearDocumentCache } from '../utils/document-loader.js';
import { initializeWebBrowser } from '../utils/langchain-setup.js';

// Initialize environment variables
async function setupEnvironmentVariables() {
  // Get environment variables from .env
  const envVars = {
    // Groq
    GROQ_API_BASE_URL: process.env.GROQ_API_BASE_URL,
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    GROQ_MODEL: process.env.GROQ_MODEL,
    
    // Google Gemini
    GEMINI_API_BASE_URL: process.env.GEMINI_API_BASE_URL,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL,
    
    // Cohere
    COHERE_API_BASE_URL: process.env.COHERE_API_BASE_URL,
    COHERE_API_KEY: process.env.COHERE_API_KEY,
    COHERE_MODEL: process.env.COHERE_MODEL,
    
    // OpenRouter
    OPENROUTER_API_BASE_URL: process.env.OPENROUTER_API_BASE_URL,
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
    OPENROUTER_MODEL: process.env.OPENROUTER_MODEL,
    
    // Ollama
    OLLAMA_API_BASE_URL: process.env.OLLAMA_API_BASE_URL,
    OLLAMA_MODEL: process.env.OLLAMA_MODEL
  };
  
  // Store environment variables in chrome.storage.local
  await chrome.storage.local.set(envVars);
  console.log('Environment variables set in storage:', envVars);
}

// Initialize the web browser tool
const webBrowser = initializeWebBrowser();

// Track active requests to prevent duplicates
const activeRequests = new Set();

// Message handler for communication with popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Service worker received message:', message, 'from sender:', sender);
  
  // Use the sender ID to make the response ID unique
  const requestId = `${sender.id}-${Date.now()}`;
  
  if (activeRequests.has(requestId)) {
    console.log('Request already in progress, rejecting:', requestId);
    sendResponse({ error: 'A request is already in progress' });
    return true;
  }
  
  // Handle different message types
  switch (message.type) {
    case 'IMPROVE_PROMPT':
      console.log('Handling IMPROVE_PROMPT message with prompt:', message.prompt);
      improvePrompt(message.prompt, sendResponse, requestId);
      break;
      
    case 'EXTRACT_CONTENT':
      console.log('Handling EXTRACT_CONTENT message with URL:', message.url);
      extractPageContent(message.url, sendResponse, requestId);
      break;
      
    case 'GENERATE_CODE':
      console.log('Handling GENERATE_CODE message with requirements:', message.requirements);
      generateCode(message.requirements, message.language, sendResponse, requestId);
      break;
      
    case 'CLEAR_CACHE':
      console.log('Handling CLEAR_CACHE message');
      clearCache(sendResponse, requestId);
      break;
      
    default:
      console.log('Unknown message type:', message.type);
      sendResponse({ error: 'Unknown message type' });
      return false;
  }
  
  // Return true to indicate we'll respond asynchronously
  console.log('Setup async response handling for request:', requestId);
  return true;
});

// Improve prompt using LangChain
async function improvePrompt(prompt, sendResponse, requestId) {
  console.log('Starting improvePrompt function with prompt:', prompt);
  activeRequests.add(requestId);
  
  try {
    console.log('Getting LangChain for prompt improvement');
    const chain = await getLangChain('promptImprovement');
    console.log('Invoking chain with prompt');
    const result = await chain.invoke({ userPrompt: prompt });
    console.log('Chain result received:', result);
    
    sendResponse({ success: true, result });
  } catch (error) {
    console.error('Error improving prompt:', error);
    sendResponse({ error: error.message });
  } finally {
    activeRequests.delete(requestId);
    console.log('Finished improvePrompt function');
  }
}

// Extract and analyze content from a webpage
async function extractPageContent(url, sendResponse, requestId) {
  console.log('Starting extractPageContent function with URL:', url);
  activeRequests.add(requestId);
  
  try {
    // First try to use the web browser tool
    let pageContent;
    try {
      console.log('Using web browser tool to extract content');
      const webpageInfo = await webBrowser.invoke({ url });
      pageContent = webpageInfo.extractedPageContent;
    } catch (browserError) {
      // Fallback to document loader if web browser tool fails
      console.log('Web browser tool failed, falling back to document loader:', browserError);
      const docs = await loadDocument(url);
      pageContent = docs.map(doc => doc.pageContent).join('\n\n');
    }
    
    // Process extracted content
    console.log('Getting LangChain for content extraction');
    const chain = await getLangChain('contentExtraction');
    console.log('Invoking chain with page content');
    const result = await chain.invoke({ pageContent });
    console.log('Chain result received for extraction');
    
    sendResponse({ success: true, result });
  } catch (error) {
    console.error('Error extracting content:', error);
    sendResponse({ error: error.message });
  } finally {
    activeRequests.delete(requestId);
    console.log('Finished extractPageContent function');
  }
}

// Generate code based on requirements
async function generateCode(requirements, language, sendResponse, requestId) {
  console.log('Starting generateCode function with requirements:', requirements, 'language:', language);
  activeRequests.add(requestId);
  
  try {
    console.log('Getting LangChain for code generation');
    const chain = await getLangChain('codeGeneration');
    console.log('Invoking chain for code generation');
    const result = await chain.invoke({
      userRequirements: requirements,
      programmingLanguage: language
    });
    console.log('Chain result received for code generation');
    
    sendResponse({ success: true, result });
  } catch (error) {
    console.error('Error generating code:', error);
    sendResponse({ error: error.message });
  } finally {
    activeRequests.delete(requestId);
    console.log('Finished generateCode function');
  }
}

// Clear all caches
async function clearCache(sendResponse, requestId) {
  console.log('Starting clearCache function');
  activeRequests.add(requestId);
  
  try {
    await clearDocumentCache();
    console.log('Document cache cleared successfully');
    sendResponse({ success: true, message: 'Cache cleared successfully' });
  } catch (error) {
    console.error('Error clearing cache:', error);
    sendResponse({ error: error.message });
  } finally {
    activeRequests.delete(requestId);
    console.log('Finished clearCache function');
  }
}

// Initialize when service worker starts
(async function initialize() {
  console.log('Starting service worker initialization');
  await setupEnvironmentVariables();
  console.log('Prompt Perfect service worker initialized successfully');
})();