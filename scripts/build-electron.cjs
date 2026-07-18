const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('Compiling Electron TypeScript files...');
try {
  execSync('npx tsc -p tsconfig.electron.json', { stdio: 'inherit' });
} catch (err) {
  console.error('Compilation failed:', err);
  process.exit(1);
}

const distPath = path.join(__dirname, '../dist-electron');
console.log(`Ensuring directory ${distPath} exists...`);
if (!fs.existsSync(distPath)) {
  fs.mkdirSync(distPath, { recursive: true });
}

console.log('Writing dist-electron/package.json with type="commonjs"...');
fs.writeFileSync(
  path.join(distPath, 'package.json'),
  JSON.stringify({ type: 'commonjs' }, null, 2)
);

console.log('Electron build setup finished.');
