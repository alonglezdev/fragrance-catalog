import { expect, test as setup } from '@playwright/test';
import {
  adminCredentials,
  adminStorageStatePath,
  ensureEmptyStorageState,
  hasAdminCredentials,
  missingCredentialsMessage,
} from './support/credentials';

setup('sign in to the panel once for every admin test', async ({ page }) => {
  ensureEmptyStorageState();
  setup.skip(!hasAdminCredentials, missingCredentialsMessage);

  await page.goto('/admin/precios');
  await expect(page).toHaveURL(/\/admin\/login\?returnUrl=%2Fadmin%2Fprecios/);
  await page.getByLabel('Correo').fill(adminCredentials.email);
  await page.getByLabel('Contraseña').fill(adminCredentials.password);
  await page.getByRole('button', { name: 'Entrar' }).click();

  const rejection = page.getByRole('alert');
  await expect(
    page.getByRole('heading', { name: 'Precios', level: 1 }).or(rejection),
  ).toBeVisible();
  if (await rejection.isVisible()) {
    throw new Error(
      `El panel rechazó la cuenta de E2E_ADMIN_EMAIL: "${await rejection.innerText()}". Revisa la cuenta local.`,
    );
  }
  await expect(page).toHaveURL(/\/admin\/precios$/);
  await page.context().storageState({ path: adminStorageStatePath });
});
