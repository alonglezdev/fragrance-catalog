import { expect, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './support/accessibility';
import { hasAdminCredentials, missingCredentialsMessage } from './support/credentials';
import {
  removeSeededSync,
  SeededFailedSync,
  seedInterruptedSync,
} from './support/seeded-sync-runs';

test.describe('admin sync errors', () => {
  test.skip(!hasAdminCredentials, missingCredentialsMessage);

  let seeded: SeededFailedSync;

  test.beforeEach(() => {
    seeded = seedInterruptedSync();
  });

  test.afterEach(() => {
    removeSeededSync(seeded.runId);
  });

  test('explains a failed sync in Spanish and leads to the perfume that failed', async ({
    page,
  }) => {
    await page.goto('/admin/actualizaciones');
    const failedRun = page.getByRole('link', {
      name: /Se interrumpió · revisó 275 de 973 perfumes/,
    });
    await expect(failedRun).toBeVisible();

    await failedRun.click();
    await expect(
      page.getByText(
        'Se interrumpió: revisó 275 de 973 perfumes. No cambió ningún precio ni perfume.',
      ),
    ).toBeVisible();
    await expect(page.getByText('Vuelve a intentarlo con “Actualizar ahora”.')).toBeVisible();
    const errors = page.getByRole('region', { name: 'Errores (1)' });
    await expect(errors).toBeVisible();
    await expect(errors.getByRole('listitem')).toHaveCount(1);
    await expect(errors.getByText(/se interrumpió antes de terminar/)).toHaveCount(0);
    await expect(page.getByText('The sync was interrupted before it finished.')).toHaveCount(0);
    await expect(page.getByText('sync', { exact: true })).toHaveCount(0);
    await expectNoAccessibilityViolations(page);

    await page
      .getByRole('link', { name: `Ver ${seeded.perfumeBrand} ${seeded.perfumeName} en productos` })
      .click();
    await expect(page).toHaveURL(/\/admin\/productos\?q=/);
    await expect(page.getByRole('searchbox', { name: 'Buscar por perfume o marca' })).toHaveValue(
      seeded.perfumeName,
    );
    await expect(
      page.getByText(seeded.perfumeBrand, { exact: true }).filter({ visible: true }).first(),
    ).toBeVisible();
  });

  test('takes the old sync address to the same update in Actualizaciones', async ({ page }) => {
    await page.goto(`/admin/sync/${seeded.runId}`);

    await expect(page).toHaveURL(new RegExp(`/admin/actualizaciones/${seeded.runId}$`));
    await expect(page.getByRole('link', { name: 'Regresar a actualizaciones' })).toBeVisible();
  });
});
