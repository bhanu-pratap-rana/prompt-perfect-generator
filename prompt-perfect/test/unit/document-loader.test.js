// test/unit/document-loader.test.js
import { jest } from '@jest/globals';
import { loadDocument, clearDocumentCache } from '../../src/utils/document-loader';

// Mock chrome API
global.chrome = {
  storage: {
    local: {
      get: jest.fn(),
      set: jest.fn(),
      remove: jest.fn()
    }
  }
};

// Mock CheerioWebBaseLoader
jest.mock('@langchain/community/document_loaders/web/cheerio', () => ({
  CheerioWebBaseLoader: jest.fn().mockImplementation(() => ({
    load: jest.fn().mockResolvedValue([
      { pageContent: 'Test page content 1', metadata: { source: 'test-url' } },
      { pageContent: 'Test page content 2', metadata: { source: 'test-url' } }
    ])
  }))
}));

// Mock RecursiveCharacterTextSplitter
jest.mock('langchain/text_splitter', () => ({
  RecursiveCharacterTextSplitter: jest.fn().mockImplementation(() => ({
    splitDocuments: jest.fn().mockImplementation(docs => Promise.resolve(docs))
  }))
}));

describe('Document Loader', () => {
  const testUrl = 'https://example.com';
  const cacheKey = `doc_cache_${testUrl}`;
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  test('loadDocument should fetch and cache documents when not in cache', async () => {
    // Mock empty cache
    chrome.storage.local.get.mockResolvedValue({});
    
    const docs = await loadDocument(testUrl);
    
    expect(docs).toHaveLength(2);
    expect(docs[0].pageContent).toBe('Test page content 1');
    
    // Verify cache was set
    expect(chrome.storage.local.set).toHaveBeenCalledWith({
      [cacheKey]: expect.objectContaining({
        documents: docs,
        timestamp: expect.any(Number)
      })
    });
  });
  
  test('loadDocument should use cached documents when available and not expired', async () => {
    // Mock cache hit
    const cachedDocs = [
      { pageContent: 'Cached content 1', metadata: { source: 'test-url' } }
    ];
    chrome.storage.local.get.mockResolvedValue({
      [cacheKey]: {
        documents: cachedDocs,
        timestamp: Date.now() // Recent timestamp
      }
    });
    
    const docs = await loadDocument(testUrl);
    
    expect(docs).toBe(cachedDocs);
    // Verify cache was not set again
    expect(chrome.storage.local.set).not.toHaveBeenCalled();
  });
  
  test('clearDocumentCache should remove all cached documents', async () => {
    // Mock finding cached items
    chrome.storage.local.get.mockResolvedValue({
      'doc_cache_url1': { documents: [], timestamp: 0 },
      'doc_cache_url2': { documents: [], timestamp: 0 },
      'other_key': 'value'
    });
    
    await clearDocumentCache();
    
    // Verify only cache keys were removed
    expect(chrome.storage.local.remove).toHaveBeenCalledWith([
      'doc_cache_url1',
      'doc_cache_url2'
    ]);
  });
});