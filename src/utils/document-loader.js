// src/utils/document-loader.js
// Cache time-to-live in milliseconds (1 hour)
const CACHE_TTL = 60 * 60 * 1000;

// Simple text splitter function
function splitTextIntoChunks(text, chunkSize = 1000, overlap = 200) {
  const chunks = [];
  let i = 0;
  
  while (i < text.length) {
    const chunk = text.slice(i, i + chunkSize);
    chunks.push(chunk);
    i += chunkSize - overlap;
  }
  
  return chunks;
}

// Load and cache document from URL
export async function loadDocument(url) {
  try {
    // Check cache first
    const cacheKey = `doc_cache_${url}`;
    const cachedData = await chrome.storage.local.get([cacheKey]);
    
    if (cachedData[cacheKey] && 
        cachedData[cacheKey].timestamp > Date.now() - CACHE_TTL) {
      console.log('Using cached document for:', url);
      return cachedData[cacheKey].documents;
    }
    
    // If not in cache or expired, fetch and process
    console.log('Fetching document from:', url);
    
    // Use fetch API instead of CheerioWebBaseLoader
    const response = await fetch(url);
    const html = await response.text();
    
    // Simple text extraction from HTML
    const text = html.replace(/<[^>]*>/g, ' ')
                     .replace(/\s+/g, ' ')
                     .trim();
    
    // Split text into manageable chunks
    const textChunks = splitTextIntoChunks(text);
    const docs = textChunks.map(chunk => ({
      pageContent: chunk,
      metadata: { source: url }
    }));
    
    // Cache the result
    await chrome.storage.local.set({
      [cacheKey]: {
        documents: docs,
        timestamp: Date.now()
      }
    });
    
    return docs;
  } catch (error) {
    console.error('Error loading document:', error);
    throw error;
  }
}

// Clear cached documents
export async function clearDocumentCache() {
  const items = await chrome.storage.local.get(null);
  const cacheKeys = Object.keys(items).filter(key => key.startsWith('doc_cache_'));
  
  if (cacheKeys.length > 0) {
    await chrome.storage.local.remove(cacheKeys);
    console.log('Document cache cleared:', cacheKeys.length, 'items removed');
  }
}