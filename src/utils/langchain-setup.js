// src/utils/langchain-setup.js
import { ChatOpenAI } from "@langchain/openai";
import { ChatGroq } from "@langchain/groq";
import { ChatCohere } from "@langchain/cohere";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { createChain } from "./chain-factory.js";
import loadEnv from "./env-loader.js";

// Initialize LLM providers based on available API keys
export async function initializeLLMs() {
  const env = await loadEnv();
  const models = {};
  
  // Groq model
  if (env.GROQ_API_KEY) {
    models.groq = new ChatGroq({
      apiKey: env.GROQ_API_KEY,
      baseURL: env.GROQ_API_BASE_URL,
      modelName: env.GROQ_MODEL || "llama-3.3-70b-versatile",
      temperature: 0.7
    });
  }
  
  // Google Gemini model
  if (env.GEMINI_API_KEY) {
    models.gemini = new ChatGoogleGenerativeAI({
      apiKey: env.GEMINI_API_KEY,
      modelName: env.GEMINI_MODEL || "gemini-1.5-flash",
      temperature: 0.7
    });
  }
  
  // Cohere model
  if (env.COHERE_API_KEY) {
    models.cohere = new ChatCohere({
      apiKey: env.COHERE_API_KEY,
      model: env.COHERE_MODEL || "command-a-03-2025",
      temperature: 0.7
    });
  }
  
  // OpenRouter model
  if (env.OPENROUTER_API_KEY) {
    models.openrouter = new ChatOpenAI({
      baseURL: env.OPENROUTER_API_BASE_URL,
      apiKey: env.OPENROUTER_API_KEY,
      modelName: env.OPENROUTER_MODEL || "mistral-7b",
      temperature: 0.7
    });
  }
  
  // Ollama local model
  if (env.OLLAMA_API_BASE_URL) {
    models.ollama = new ChatOpenAI({
      baseURL: env.OLLAMA_API_BASE_URL,
      apiKey: "not-needed", // Ollama doesn't require an API key
      modelName: env.OLLAMA_MODEL || "deepseek-r1:8b",
      temperature: 0.7
    });
  }

  return models;
}

// Initialize WebBrowser tool for page content extraction
export function initializeWebBrowser() {
  // Using a simple fetch-based implementation instead of WebBrowser
  return {
    invoke: async ({ url }) => {
      try {
        const response = await fetch(url);
        const html = await response.text();
        
        // Simple extraction - in production you would use a more robust parser
        const textContent = html.replace(/<[^>]*>/g, ' ')
                               .replace(/\s+/g, ' ')
                               .trim();
        
        return {
          extractedPageContent: textContent
        };
      } catch (error) {
        throw new Error(`Failed to fetch URL: ${error.message}`);
      }
    }
  };
}

// Create and return an appropriate chain based on the use case
export async function getLangChain(chainType, modelProvider = "groq") {
  const models = await initializeLLMs();
  const model = models[modelProvider];
  
  if (!model) {
    throw new Error(`Provider ${modelProvider} not configured. Please set API key.`);
  }
  
  return createChain(chainType, model);
}