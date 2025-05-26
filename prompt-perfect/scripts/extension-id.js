// scripts/extension-id.js
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Generate a deterministic extension ID based on the package name
function generateExtensionId() {
  const packagePath = path.join(__dirname, '..', 'package.json');
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  
  // Use package name as seed
  const seed = pkg.name;
  
  // Generate hash
  const hash = crypto.createHash('sha256').update(seed).digest('hex');
  
  // Convert to Chrome extension ID format (first 32 chars, base16 to base32)
  const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
  const hashBase16 = hash.substring(0, 32);
  let idBase32 = '';
  
  for (let i = 0; i < hashBase16.length; i += 5) {
    const chunk = hashBase16.substring(i, i + 5);
    const chunkValue = parseInt(chunk, 16) % 32;
    idBase32 += chars[chunkValue];
  }
  
  return idBase32;
}

// Save extension ID to a file for reference
function saveExtensionId() {
  const id = generateExtensionId();
  const idFile = path.join(__dirname, '..', 'extension-id.txt');
  fs.writeFileSync(idFile, id);
  console.log(`Extension ID: ${id} saved to extension-id.txt`);
  return id;
}

// Usage from command line
if (require.main === module) {
  saveExtensionId();
}

module.exports = {
  generateExtensionId,
  saveExtensionId
};