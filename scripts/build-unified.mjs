import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const userDist = path.join(rootDir, 'user-app', 'dist');
const adminDist = path.join(rootDir, 'admin-app', 'dist');
const workerPublic = path.join(rootDir, 'worker', 'public');
const workerPublicAdmin = path.join(workerPublic, 'admin');

console.log('1/4 Building user-app...');
execSync('npm run build:user', { cwd: rootDir, stdio: 'inherit' });

console.log('2/4 Building admin-app (base: /admin/)...');
execSync('npm run build:admin', { cwd: rootDir, stdio: 'inherit' });

console.log('3/4 Assembling worker/public bundle...');
fs.rmSync(workerPublic, { recursive: true, force: true });
fs.mkdirSync(workerPublic, { recursive: true });
fs.cpSync(userDist, workerPublic, { recursive: true });

fs.mkdirSync(workerPublicAdmin, { recursive: true });
fs.cpSync(adminDist, workerPublicAdmin, { recursive: true });

// Remove Pages-only _redirects from unified Worker assets directory
for (const redir of [path.join(workerPublic, '_redirects'), path.join(workerPublicAdmin, '_redirects')]) {
  if (fs.existsSync(redir)) fs.rmSync(redir, { force: true });
}

console.log('4/4 Typechecking worker...');
execSync('npm run build:worker', { cwd: rootDir, stdio: 'inherit' });

console.log('\nUnified deployment bundle ready in worker/public!');
console.log('  /         -> user-app');
console.log('  /admin/*  -> admin-app');
console.log('  /api/*    -> Cloudflare Worker API');
console.log('\nDeploy everything with: npm run deploy:unified');
