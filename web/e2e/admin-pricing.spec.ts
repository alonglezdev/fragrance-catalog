import { expect, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './support/accessibility';
import { hasAdminCredentials, missingCredentialsMessage } from './support/credentials';

const pricingSettingsUrl = '/api/admin/settings/pricing';

test.describe('admin pricing', () => {
  test.skip(!hasAdminCredentials, missingCredentialsMessage);

  let originalSettings: unknown;

  test.beforeEach(async ({ request }) => {
    const response = await request.get(pricingSettingsUrl);
    expect(response.ok()).toBe(true);
    originalSettings = await response.json();
  });

  test.afterEach(async ({ request }) => {
    const restored = await request.put(pricingSettingsUrl, { data: originalSettings });
    expect(restored.ok()).toBe(true);
  });

  test('changes a pricing setting only after seeing the preview', async ({ page }) => {
    await page.goto('/admin/precios');
    await expect(page.getByRole('heading', { name: 'Precios', level: 1 })).toBeVisible();
    await expectNoAccessibilityViolations(page);

    const minProfit = page.getByLabel('Ganancia mínima');
    const currentValue = Number(await minProfit.inputValue());
    await minProfit.fill(String(currentValue + 1));
    await page
      .getByRole('region', { name: 'Configuración general' })
      .getByRole('button', { name: 'Ver vista previa' })
      .click();

    const preview = page.getByRole('dialog', { name: 'Vista previa de precios' });
    await expect(preview).toBeVisible();
    await expect(preview).toContainText(/cambia|Ningún precio cambia/);
    await preview.getByRole('button', { name: 'Guardar cambios' }).click();

    await expect(page.getByText('Guardaste la configuración de precios.')).toBeVisible();
    await expect(minProfit).toHaveValue(String(currentValue + 1));
  });

  test('previews a brand rule found with the search without saving it', async ({ page }) => {
    await page.goto('/admin/precios');
    await page.getByRole('button', { name: 'Nueva regla' }).click();

    const ruleForm = page.getByRole('dialog', { name: 'Nueva regla' });
    await ruleForm.getByLabel('Tipo').selectOption({ label: 'Marca' });
    await ruleForm.getByLabel('Buscar marca').fill('a');
    const brands = ruleForm.getByRole('list', { name: 'Marcas encontradas' });
    await brands.getByRole('button').first().click();
    await ruleForm.getByLabel(/Valor/).fill('5');
    await ruleForm.getByRole('button', { name: 'Ver vista previa' }).click();

    const preview = page.getByRole('dialog', { name: 'Vista previa de precios' });
    await expect(preview).toBeVisible();
    await expect(preview).toContainText(/cambia|Ningún precio cambia/);
    await preview.getByRole('button', { name: 'Cancelar' }).click();
    await expect(preview).toBeHidden();
  });

  test('main admin pages are accessible', async ({ page }) => {
    for (const path of ['/admin', '/admin/productos', '/admin/alertas', '/admin/ajustes']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expectNoAccessibilityViolations(page);
    }
  });
});
