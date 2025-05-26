// test/e2e/mock-chrome-api.js
// This script mocks the Chrome extension API for testing

// Track API calls for assertions
window.mockChromeApiCalls = [];

// Mock the chrome API
window.chrome = {
  runtime: {
    sendMessage: (message, callback) => {
      // Record the call
      window.mockChromeApiCalls.push({
        api: 'runtime.sendMessage',
        args: message
      });
      
      // Mock responses based on message type
      if (message.type === 'IMPROVE_PROMPT') {
        // Simulate async response
        setTimeout(() => {
          callback({
            success: true,
            result: `<improved-prompt>
Create a responsive landing page with the following components:
1. Hero section with a clear value proposition
2. Features section highlighting the main benefits
3. Customer testimonials for social proof
4. Pricing information with multiple tiers
5. Call-to-action form for lead generation
</improved-prompt>
<explanation>
I've made your prompt more specific by adding structure, essential components, and design considerations that will help the AI generate a more complete landing page design.
</explanation>`
          });
        }, 1000);
      } else if (message.type === 'EXTRACT_CONTENT') {
        setTimeout(() => {
          callback({
            success: true,
            result: `# Content Summary\n\nThis is a mock extracted content summary.`
          });
        }, 1000);
      } else if (message.type === 'GENERATE_CODE') {
        setTimeout(() => {
          callback({
            success: true,
            result: "```javascript\n// This is mock generated code\nfunction example() {\n  console.log('Hello world');\n}\n```"
          });
        }, 1000);
      } else if (message.type === 'CLEAR_CACHE') {
        setTimeout(() => {
          callback({
            success: true,
            message: 'Cache cleared successfully'
          });
        }, 500);
      }
      
      return true; // Indicate async response
    },
    
    onMessage: {
      addListener: (callback) => {
        window.mockMessageListener = callback;
      }
    }
  },
  
  tabs: {
    query: (queryInfo, callback) => {
      window.mockChromeApiCalls.push({
        api: 'tabs.query',
        args: queryInfo
      });
      
      callback([{
        id: 1,
        url: 'https://example.com'
      }]);
    },
    
    sendMessage: (tabId, message, callback) => {
      window.mockChromeApiCalls.push({
        api: 'tabs.sendMessage',
        args: { tabId, message }
      });
      
      if (message.type === 'GET_SELECTED_TEXT') {
        callback({ text: 'Mocked selected text' });
      }
    }
  },
  
  storage: {
    local: {
      get: (keys, callback) => {
        window.mockChromeApiCalls.push({
          api: 'storage.local.get',
          args: keys
        });
        
        // Mock stored data
        const data = {
          OPENAI_API_KEY: 'stored-openai-key',
          GROQ_API_KEY: 'stored-groq-key',
          COHERE_API_KEY: 'stored-cohere-key'
        };
        
        if (Array.isArray(keys)) {
          const result = {};
          keys.forEach(key => {
            if (data[key]) result[key] = data[key];
          });
          callback(result);
        } else if (typeof keys === 'object') {
          const result = {};
          Object.keys(keys).forEach(key => {
            result[key] = data[key] || keys[key];
          });
          callback(result);
        } else if (keys === null) {
          callback(data);
        } else {
          const result = {};
          if (data[keys]) result[keys] = data[keys];
          callback(result);
        }
      },
      
      set: (items, callback) => {
        window.mockChromeApiCalls.push({
          api: 'storage.local.set',
          args: items
        });
        
        if (callback) callback();
      },
      
      remove: (keys, callback) => {
        window.mockChromeApiCalls.push({
          api: 'storage.local.remove',
          args: keys
        });
        
        if (callback) callback();
      }
    }
  }
};

console.log('Chrome API mock initialized for testing');