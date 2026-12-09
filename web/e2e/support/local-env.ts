import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const localEnvPath = resolve('.env.e2e.local');

if (existsSync(localEnvPath)) {
  process.loadEnvFile(localEnvPath);
}
