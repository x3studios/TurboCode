'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const partsDir = path.join(root, 'desktop-source', 'parts');
const markerFiles = [
  path.join(root, 'electron', 'main.cjs'),
  path.join(root, 'src', 'renderer', 'App.tsx'),
  path.join(root, 'src', 'renderer', 'styles.css')
];

if (markerFiles.every(file => fs.existsSync(file))) {
  console.log('[restore] Desktop source is already present.');
  process.exit(0);
}

if (!fs.existsSync(partsDir)) {
  console.error('[restore] Missing desktop-source/parts. The source archive is incomplete.');
  process.exit(1);
}

const parts = fs.readdirSync(partsDir)
  .filter(name => /^source-\d+\.b64$/i.test(name))
  .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));

if (!parts.length) {
  console.error('[restore] No source archive parts were found.');
  process.exit(1);
}

for (let i = 0; i < parts.length; i++) {
  const expected = `source-${String(i).padStart(2, '0')}.b64`;
  if (parts[i] !== expected) {
    console.error(`[restore] Missing or misnamed archive part: expected ${expected}, found ${parts[i]}.`);
    process.exit(1);
  }
}

let encoded = '';
for (const part of parts) {
  const value = fs.readFileSync(path.join(partsDir, part), 'utf8').replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(value)) {
    console.error(`[restore] Archive part ${part} contains invalid Base64 data.`);
    process.exit(1);
  }
  encoded += value;
}

let archive;
try {
  archive = Buffer.from(encoded, 'base64');
} catch (error) {
  console.error('[restore] Could not decode the source archive:', error.message);
  process.exit(1);
}

const archivePath = path.join(root, '.turbocode-source-restore.tar.gz');
fs.writeFileSync(archivePath, archive);

const list = spawnSync('tar', ['-tzf', archivePath], { cwd: root, encoding: 'utf8', windowsHide: true });
if (list.status !== 0) {
  fs.rmSync(archivePath, { force: true });
  console.error('[restore] The embedded source archive is invalid or Windows tar is unavailable.');
  console.error(list.stderr || list.error?.message || 'tar listing failed');
  process.exit(1);
}

const extracted = spawnSync('tar', ['-xzf', archivePath, '-C', root], {
  cwd: root, stdio: 'inherit', windowsHide: true
});
fs.rmSync(archivePath, { force: true });

if (extracted.status !== 0) {
  console.error('[restore] Source extraction failed. Check that Windows tar is available.');
  process.exit(extracted.status || 1);
}

const missing = markerFiles.filter(file => !fs.existsSync(file));
if (missing.length) {
  console.error('[restore] Archive extracted, but required application files are still missing:');
  for (const file of missing) console.error(' - ' + path.relative(root, file));
  process.exit(1);
}

console.log('[restore] Original desktop source restored successfully.');
