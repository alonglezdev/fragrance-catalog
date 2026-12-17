import './e2e/support/local-env';
import { defineConfig, devices } from '@playwright/test';
import { adminStorageStatePath } from './e2e/support/credentials';

const baseURL = process.env['E2E_BASE_URL'] ?? 'http://localhost:4200';

/**
 * End-to-end tests against the dev server and the local API. Public tests always run; panel tests need
 * E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD, read from .env.e2e.local when it exists, and sign in once in the setup project.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    locale: 'es-MX',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm start',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 180_000,
  },
  projects: [
    { name: 'setup', testMatch: /admin\.setup\.ts/ },
    {
      name: 'public',
      testMatch: /(catalog|layout)\.spec\.ts/,
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'admin',
      testMatch: /admin-.*\.spec\.ts/,
      dependencies: ['setup'],
      use: { ...devices['Pixel 7'], storageState: adminStorageStatePath },
    },
  ],
});
