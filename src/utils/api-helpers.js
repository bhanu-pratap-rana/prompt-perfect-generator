import { getRateLimiter } from './rate-limiter.js';

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

/**
 * Makes an API request with retry logic and rate limiting
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Fetch options
 * @param {string} apiProvider - Name of API provider for rate limiting
 * @returns {Promise<Object>} Response data
 */
export async function fetchWithRetry(endpoint, options, apiProvider) {
  const rateLimiter = getRateLimiter(apiProvider);
  
  // Check rate limit before proceeding
  if (!rateLimiter.allowRequest()) {
    throw new Error(`Rate limit exceeded for ${apiProvider}. Please try again later.`);
  }
  
  let lastError;
  
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(endpoint, options);
      
      // If not successful, throw an error
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.error?.message || 
          `API request failed with status ${response.status}`
        );
      }
      
      return await response.json();
    } catch (error) {
      lastError = error;
      
      // If this is not the last attempt, wait before retrying
      if (attempt < MAX_RETRIES - 1) {
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS * (attempt + 1)));
      }
    }
  }
  
  throw lastError;
}

/**
 * Format API parameters for a specific provider
 * @param {string} provider - API provider name
 * @param {Object} params - Request parameters
 * @returns {Object} Formatted parameters
 */
export function formatParams(provider, params) {
  switch (provider.toLowerCase()) {
    case 'groq':
    case 'openai':
    case 'openrouter':
      return {
        messages: params.messages,
        model: params.model,
        temperature: params.temperature || 0.7,
        max_tokens: params.maxTokens
      };
      
    case 'gemini':
      return {
        contents: params.messages.map(msg => ({
          parts: [{ text: msg.content }],
          role: msg.role === 'user' ? 'user' : 'model'
        })),
        generationConfig: {
          temperature: params.temperature || 0.7,
          maxOutputTokens: params.maxTokens
        }
      };
      
    case 'cohere':
      return {
        message: params.messages.map(msg => msg.content).join('\n'),
        model: params.model,
        temperature: params.temperature || 0.7,
        max_tokens: params.maxTokens
      };
      
    default:
      return params;
  }
}
