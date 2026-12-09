import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export const adminStorageStatePath = resolve('e2e', '.auth', 'admin.json');

export const adminCredentials = {
  email: process.env['E2E_ADMIN_EMAIL'] ?? '',
  password: process.env['E2E_ADMIN_PASSWORD'] ?? '',
};

export const hasAdminCredentials =
  adminCredentials.email !== '' && adminCredentials.password !== '';

export const missingCredentialsMessage =
  'Pruebas del panel omitidas: define E2E_ADMIN_EMAIL y E2E_ADMIN_PASSWORD en web/.env.e2e.local con una cuenta de administrador local.';

export function ensureEmptyStorageState(): void {
  if (existsSync(adminStorageStatePath)) {
    return;
  }
  mkdirSync(dirname(adminStorageStatePath), { recursive: true });
  writeFileSync(adminStorageStatePath, JSON.stringify({ cookies: [], origins: [] }));
}
