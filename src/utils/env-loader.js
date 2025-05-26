const loadEnv = async () => {
    try {
      const env = await chrome.storage.local.get([
        'GROQ_API_BASE_URL',
        'GROQ_API_KEY',
        'GROQ_MODEL',
        
        'GEMINI_API_BASE_URL',
        'GEMINI_API_KEY',
        'GEMINI_MODEL',
        
        'COHERE_API_BASE_URL',
        'COHERE_API_KEY',
        'COHERE_MODEL',
        
        'OPENROUTER_API_BASE_URL',
        'OPENROUTER_API_KEY',
        'OPENROUTER_MODEL',
        
        'OLLAMA_API_BASE_URL',
        'OLLAMA_MODEL'
      ]);
      return env;
    } catch (error) {
      console.error('Error loading environment variables:', error);
      return {};
    }
  };
  
  export default loadEnv;