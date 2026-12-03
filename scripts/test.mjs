import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const files = readdirSync('src', { recursive: true })
  .map((f) => String(f))
  .filter((f) => f.endsWith('.test.ts'))
  .map((f) => join('src', f));

if (files.length === 0) {
  console.error('No test files found under src/');
  process.exit(1);
}

const result = spawnSync(process.execPath, ['--import', 'tsx', '--test', ...files], {
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
