// test/e2e/extension-test.js
const { test, expect } = require('@playwright/test');

// Load the extension
test.beforeEach(async ({ context, page }) => {
  // Load the extension (adjust path as needed)
  const extensionPath = './dist';
  await context.addInitScript({
    path: './test/e2e/mock-chrome-api.js' // Mock Chrome API for testing
  });
  
  // Navigate to a test page
  await page.goto('https://example.com');
});

test('Popup UI loads correctly', async ({ page }) => {
  // Open the extension popup
  await page.goto('chrome-extension://[extension-id]/popup/popup.html');
  
  // Check that the UI elements are present
  await expect(page.locator('h1:text("Prompt Perfect")')).toBeVisible();
  await expect(page.locator('button:text("Improve Prompt")')).toBeVisible();
  
  // Check that the tabs work
  await page.click('button[data-tab="extract"]');
  await expect(page.locator('#extract-tab')).toBeVisible();
  await expect(page.locator('#improve-tab')).not.toBeVisible();
});

test('Content script can select text', async ({ page }) => {
  // Add test text to the page
  await page.evaluate(() => {
    const div = document.createElement('div');
    div.textContent = 'Test text for selection';
    div.id = 'test-content';
    document.body.appendChild(div);
  });
  
  // Inject the content script
  await page.addScriptTag({ 
    path: './dist/content/content-script.js'
  });
  
  // Select the text
  await page.locator('#test-content').selectText();
  
  // Check that the floating button appears
  await expect(page.locator('.prompt-perfect-floating-btn')).toBeVisible();
  
  // Click the button
  await page.click('.prompt-perfect-floating-btn');
  
  // Check that the loading indicator appears
  await expect(page.locator('.prompt-perfect-loading')).toBeVisible();
});

test('API keys can be saved in settings', async ({ page }) => {
  // Open the extension popup
  await page.goto('chrome-extension://[extension-id]/popup/popup.html');
  
  // Go to settings tab
  await page.click('button[data-tab="settings"]');
  
  // Fill in API keys
  await page.fill('#openai-key', 'test-openai-key');
  await page.fill('#groq-key', 'test-groq-key');
  
  // Save settings
  await page.click('#save-settings-btn');
  
  // Check for success message
  await expect(page.locator('.success-message')).toBeVisible();
  
  // Verify storage was called (using our mocked API)
  expect(await page.evaluate(() => window.mockChromeApiCalls)).toContainEqual({
    api: 'storage.local.set',
    args: expect.objectContaining({
      OPENAI_API_KEY: 'test-openai-key',
      GROQ_API_KEY: 'test-groq-key'
    })
  });
});

test('Improve prompt feature works', async ({ page }) => {
  // Open the extension popup
  await page.goto('chrome-extension://[extension-id]/popup/popup.html');
  
  // Enter a prompt
  await page.fill('#prompt-input', 'Create a landing page');
  
  // Click improve button
  await page.click('#improve-btn');
  
  // Check that the loading indicator appears
  await expect(page.locator('.loader')).toBeVisible();
  
  // Wait for response (our mock will return after 1 second)
  await page.waitForTimeout(1500);
  
  // Check that the result appears
  await expect(page.locator('#improve-result')).toBeVisible();
  await expect(page.locator('#improve-result .result-content')).toContainText('Improved Prompt');
});