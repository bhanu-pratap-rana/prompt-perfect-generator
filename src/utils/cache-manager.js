// src/utils/cache-manager.js
// TTL values in milliseconds
const CACHE_TTL = {
    DOCUMENT: 60 * 60 * 1000,    // 1 hour
    AI_RESPONSE: 24 * 60 * 60 * 1000,  // 1 day
    API_USAGE: 5 * 60 * 1000     // 5 minutes
  };
  
  // Maximum number of items to keep in each cache
  const CACHE_MAX_ITEMS = {
    DOCUMENT: 50,
    AI_RESPONSE: 100,
    API_USAGE: 10
  };
  
  // Cache an item with TTL
  async function cacheItem(key, value, type = 'DOCUMENT') {
    try {
      // Get existing cache to manage size
      const cacheData = await chrome.storage.local.get(`cache_${type}`);
      const cache = cacheData[`cache_${type}`] || {};
      
      // Add new item
      cache[key] = {
        value,
        timestamp: Date.now()
      };
      
      // Prune cache if needed
      const keys = Object.keys(cache);
      if (keys.length > CACHE_MAX_ITEMS[type]) {
        // Find oldest items
        const sortedKeys = keys.sort((a, b) => 
          cache[a].timestamp - cache[b].timestamp
        );
        
        // Remove oldest items
        const keysToRemove = sortedKeys.slice(0, keys.length - CACHE_MAX_ITEMS[type]);
        keysToRemove.forEach(k => delete cache[k]);
      }
      
      // Save updated cache
      await chrome.storage.local.set({ [`cache_${type}`]: cache });
      
      return true;
    } catch (error) {
      console.error('Error caching item:', error);
      return false;
    }
  }
  
  // Retrieve cached item if not expired
  async function getCachedItem(key, type = 'DOCUMENT') {
    try {
      const cacheData = await chrome.storage.local.get(`cache_${type}`);
      const cache = cacheData[`cache_${type}`] || {};
      
      if (cache[key] && cache[key].timestamp > Date.now() - CACHE_TTL[type]) {
        return cache[key].value;
      }
      
      return null;
    } catch (error) {
      console.error('Error retrieving cached item:', error);
      return null;
    }
  }
  
  // Clear cache of specific type or all caches
  async function clearCache(type = null) {
    try {
      if (type) {
        await chrome.storage.local.remove(`cache_${type}`);
      } else {
        await chrome.storage.local.remove([
          'cache_DOCUMENT',
          'cache_AI_RESPONSE',
          'cache_API_USAGE'
        ]);
      }
      
      return true;
    } catch (error) {
      console.error('Error clearing cache:', error);
      return false;
    }
  }
  
  export {
    cacheItem,
    getCachedItem,
    clearCache,
    CACHE_TTL,
    CACHE_MAX_ITEMS
  };