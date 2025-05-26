// test/unit/langchain-setup.test.js
import { jest } from '@jest/globals';
import { initializeLLMs, initializeWebBrowser, getLangChain } from '../../src/utils/langchain-setup';

// Mock chrome API
global.chrome = {
  storage: {
    local: {
      get: jest.fn(),
      set: jest.fn()
    }
  }
};

// Mock env loader
jest.mock('../../src/utils/env-loader', () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue({
    OPENAI_API_KEY: 'test-openai-key',
    GROQ_API_KEY: 'test-groq-key',
    COHERE_API_KEY: 'test-cohere-key'
  })
}));

// Mock chain factory
jest.mock('../../src/utils/chain-factory', () => ({
  __esModule: true,
  createChain: jest.fn().mockImplementation((chainType, model) => {
    return {
      chainType,
      model,
      invoke: jest.fn().mockResolvedValue('Mocked chain result')
    };
  })
}));

describe('LangChain Setup', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  test('initializeLLMs should create models for each API key', async () => {
    const models = await initializeLLMs();
    
    expect(models).toHaveProperty('openai');
    expect(models).toHaveProperty('groq');
    expect(models).toHaveProperty('cohere');
    
    expect(models.openai.openAIApiKey).toBe('test-openai-key');
    expect(models.groq.apiKey).toBe('test-groq-key');
    expect(models.cohere.apiKey).toBe('test-cohere-key');
  });
  
  test('initializeWebBrowser should return a WebBrowser instance', () => {
    const webBrowser = initializeWebBrowser();
    expect(webBrowser).toBeDefined();
    expect(webBrowser.constructor.name).toBe('WebBrowser');
  });
  
  test('getLangChain should create appropriate chain', async () => {
    const chain = await getLangChain('promptImprovement', 'openai');
    
    expect(chain).toBeDefined();
    expect(chain.chainType).toBe('promptImprovement');
    expect(chain.model).toBeDefined();
    expect(chain.invoke).toBeDefined();
  });
  
  test('getLangChain should throw error for invalid provider', async () => {
    await expect(getLangChain('promptImprovement', 'invalid')).rejects.toThrow();
  });
});