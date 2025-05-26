// scripts/package-extension.js
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');
const { execSync } = require('child_process');

// Ensure the build is up to date
console.log('Building extension...');
execSync('npm run build', { stdio: 'inherit' });

// Create output directory if it doesn't exist
const outputDir = path.join(__dirname, '..', 'packages');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir);
}

// Get version from manifest.json
const manifestPath = path.join(__dirname, '..', 'dist', 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const version = manifest.version;

// Package name with version
const packageName = `prompt-perfect-v${version}`;
const zipPath = path.join(outputDir, `${packageName}.zip`);

// Create a zip archive
console.log(`Creating ${packageName}.zip...`);
const output = fs.createWriteStream(zipPath);
const archive = archiver('zip', {
  zlib: { level: 9 } // Maximum compression
});

// Handle archive warnings and errors
archive.on('warning', (err) => {
  if (err.code === 'ENOENT') {
    console.warn('Warning:', err);
  } else {
    throw err;
  }
});

archive.on('error', (err) => {
  throw err;
});

// Pipe archive data to the file
archive.pipe(output);

// Add the dist directory contents to the zip
archive.directory(path.join(__dirname, '..', 'dist'), false);

// Finalize the archive
archive.finalize();

output.on('close', () => {
  const fileSizeInMB = (archive.pointer() / 1048576).toFixed(2);
  console.log(`Extension packaged successfully: ${zipPath} (${fileSizeInMB} MB)`);
  console.log('The extension is ready for upload to the Chrome Web Store!');
});