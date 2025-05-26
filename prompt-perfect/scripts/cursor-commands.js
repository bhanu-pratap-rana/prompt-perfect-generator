// scripts/cursor-commands.js
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// List of predefined Cursor AI commands for the project
const PREDEFINED_COMMANDS = [
  {
    name: 'scaffold-component',
    description: 'Generate a new extension UI component',
    template: 'Create a complete React component for the Chrome extension popup that handles: {{userInput}}'
  },
  {
    name: 'update-manifest',
    description: 'Update manifest.json with new permissions or features',
    template: 'Modify the manifest.json to add these new features: {{userInput}}'
  },
  {
    name: 'debug-service-worker',
    description: 'Debug service worker issues',
    template: 'Diagnose and fix this service worker issue: {{userInput}}'
  }
];

// Register commands with Cursor
function registerCommands() {
  try {
    const cursorrcPath = path.join(process.cwd(), '.cursorrc');
    
    // Create or update .cursorrc file
    let config = {};
    if (fs.existsSync(cursorrcPath)) {
      config = JSON.parse(fs.readFileSync(cursorrcPath, 'utf8'));
    }
    
    // Add commands
    config.command_shortcuts = [
      ...(config.command_shortcuts || []),
      ...PREDEFINED_COMMANDS
    ];
    
    fs.writeFileSync(cursorrcPath, JSON.stringify(config, null, 2));
    console.log('✅ Cursor AI commands registered successfully');
  } catch (error) {
    console.error('Error registering Cursor AI commands:', error);
  }
}

registerCommands();