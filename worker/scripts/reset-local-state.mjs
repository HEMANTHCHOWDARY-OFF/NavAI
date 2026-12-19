/**
 * Resets stale local QuotaCoordinator Durable Object SQLite state in worker/.wrangler/state.
 * Safe for local development only; does not affect production.
 *
 * Usage: npm --prefix worker run ai:reset-local-state
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const doDir = path.resolve(__dirname, '..', '.wrangler', 'state', 'v3', 'do', 'navai-api-QuotaCoordinator');

if (!fs.existsSync(doDir)) {
  console.log('No local QuotaCoordinator state directory found — nothing to reset.');
  process.exit(0);
}

let removed = 0;
for (const file of fs.readdirSync(doDir)) {
  if (file.endsWith('.sqlite') || file.endsWith('.sqlite-wal') || file.endsWith('.sqlite-shm')) {
    fs.unlinkSync(path.join(doDir, file));
    console.log(`Removed: ${file}`);
    removed++;
  }
}
console.log(`Done. Removed ${removed} local DO state file(s).`);
