// scripts/version-manager.js
const fs = require('fs');
const path = require('path');

// Versioning Strategy Functions
function getCurrentVersion() {
  const manifestPath = path.join(__dirname, '..', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  return manifest.version;
}

function bumpVersion(type = 'patch') {
  const manifestPath = path.join(__dirname, '..', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  
  const [major, minor, patch] = manifest.version.split('.').map(Number);
  
  let newVersion;
  switch (type) {
    case 'major':
      newVersion = `${major + 1}.0.0`;
      break;
    case 'minor':
      newVersion = `${major}.${minor + 1}.0`;
      break;
    case 'patch':
    default:
      newVersion = `${major}.${minor}.${patch + 1}`;
      break;
  }
  
  manifest.version = newVersion;
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  
  console.log(`Version bumped from ${major}.${minor}.${patch} to ${newVersion}`);
  return newVersion;
}

// Ability to update from command line
if (require.main === module) {
  const arg = process.argv[2] || 'patch';
  if (['major', 'minor', 'patch'].includes(arg)) {
    bumpVersion(arg);
  } else {
    console.error('Invalid version type. Use "major", "minor", or "patch"');
  }
}

module.exports = {
  getCurrentVersion,
  bumpVersion
};