// src/utils/rate-limiter.js
// Define rate limits for different providers
const RATE_LIMITS = {
    openai: {
      requestsPerMinute: 60,
      tokensPerMinute: 90000
    },
    groq: {
      requestsPerMinute: 100,
      tokensPerMinute: 150000
    },
    cohere: {
      requestsPerMinute: 100,
      tokensPerMinute: 100000
    }
  };
  
  // Track usage for each provider
  const usageTrackers = {};
  
  // Initialize usage tracker for a provider
  function initializeUsageTracker(provider) {
    if (!usageTrackers[provider]) {
      usageTrackers[provider] = {
        requestsThisMinute: 0,
        tokensThisMinute: 0,
        lastResetTime: Date.now()
      };
    }
    
    // Reset if it's been more than a minute
    const now = Date.now();
    if (now - usageTrackers[provider].lastResetTime > 60000) {
      usageTrackers[provider] = {
        requestsThisMinute: 0,
        tokensThisMinute: 0,
        lastResetTime: now
      };
    }
    
    return usageTrackers[provider];
  }
  
  // Check if a request would exceed rate limits
  function checkRateLimit(provider, estimatedTokens = 0) {
    const tracker = initializeUsageTracker(provider);
    const limits = RATE_LIMITS[provider] || RATE_LIMITS.openai;
    
    // Check if exceeding request limit
    if (tracker.requestsThisMinute >= limits.requestsPerMinute) {
      const waitTime = 60000 - (Date.now() - tracker.lastResetTime);
      return {
        allowed: false,
        reason: 'Request limit exceeded',
        waitTimeMs: waitTime > 0 ? waitTime : 0
      };
    }
    
    // Check if exceeding token limit
    if (tracker.tokensThisMinute + estimatedTokens >= limits.tokensPerMinute) {
      const waitTime = 60000 - (Date.now() - tracker.lastResetTime);
      return {
        allowed: false,
        reason: 'Token limit exceeded',
        waitTimeMs: waitTime > 0 ? waitTime : 0
      };
    }
    
    return { allowed: true };
  }
  
  // Record usage after a successful request
  function recordUsage(provider, tokensUsed = 0) {
    const tracker = initializeUsageTracker(provider);
    
    tracker.requestsThisMinute += 1;
    tracker.tokensThisMinute += tokensUsed;
    
    return {
      requestsRemaining: RATE_LIMITS[provider].requestsPerMinute - tracker.requestsThisMinute,
      tokensRemaining: RATE_LIMITS[provider].tokensPerMinute - tracker.tokensThisMinute
    };
  }
  
  // Estimate tokens in a string (very rough approximation)
  function estimateTokens(text) {
    // ~4 chars per token as a rough estimate
    return Math.ceil(text.length / 4);
  }
  
  export {
    checkRateLimit,
    recordUsage,
    estimateTokens,
    RATE_LIMITS
  };