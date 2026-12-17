import { expect, Page, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './support/accessibility';
import { hasAdminCredentials, missingCredentialsMessage } from './support/credentials';

const pricingSettingsUrl = '/api/admin/settings/pricing';

const changeMinProfit = async (page: Page): Promise<string> => {
  const minProfit = page.getByLabel('Avisarme si gano menos de');
  const changedValue = String(Number(await minProfit.inputValue()) + 1);
  await minProfit.fill(changedValue);
  return changedValue;
};

test.describe('admin unsaved changes', () => {
  test.skip(!hasAdminCredentials, missingCredentialsMessage);

  let savedSettings: unknown;

  test.beforeEach(async ({ request }) => {
    const response = await request.get(pricingSettingsUrl);
    expect(response.ok()).toBe(true);
    savedSettings = await response.json();
  });

  test.afterEach(async ({ request }) => {
    const response = await request.get(pricingSettingsUrl);
    expect(await response.json()).toEqual(savedSettings);
  });

  test('keeps the general profit on screen to keep editing, and leaves it after discarding', async ({
    page,
  }) => {
    await page.goto('/admin/precios/ganancia-general');
    await expect(page.getByRole('heading', { name: 'Ganancia general', level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toHaveCount(0);
    const changedValue = await changeMinProfit(page);

    await page.getByRole('button', { name: 'Regresar a precios' }).click();
    const question = page.getByRole('dialog', { name: '¿Descartar los cambios?' });
    await expect(question).toBeVisible();
    await expectNoAccessibilityViolations(page);

    await question.getByRole('button', { name: 'Seguir editando' }).click();
    await expect(question).toBeHidden();
    await expect(page).toHaveURL(/\/admin\/precios\/ganancia-general$/);
    await expect(page.getByLabel('Avisarme si gano menos de')).toHaveValue(changedValue);

    await page.getByRole('button', { name: 'Regresar a precios' }).click();
    await question.getByRole('button', { name: 'Descartar' }).click();
    await expect(page).toHaveURL(/\/admin\/precios$/);
    await expect(page.getByRole('heading', { name: 'Precios', level: 1 })).toBeVisible();
  });

  test('asks before the back button of the browser throws the changes away', async ({ page }) => {
    await page.goto('/admin/precios');
    await page.getByRole('link', { name: 'Cambiar' }).first().click();
    await expect(page.getByRole('heading', { name: 'Ganancia general', level: 1 })).toBeVisible();
    await changeMinProfit(page);

    await page.goBack();
    const question = page.getByRole('dialog', { name: '¿Descartar los cambios?' });
    await expect(question).toBeVisible();
    await question.getByRole('button', { name: 'Seguir editando' }).click();

    await expect(page).toHaveURL(/\/admin\/precios\/ganancia-general$/);
    await expect(page.getByRole('heading', { name: 'Ganancia general', level: 1 })).toBeVisible();
  });

  test('asks before leaving the settings with a changed field', async ({ page }) => {
    await page.goto('/admin/ajustes');
    await page.getByLabel('Horario de atención').fill('Horario de prueba sin guardar');

    await page
      .getByRole('navigation', { name: 'Secciones del panel' })
      .getByRole('link', { name: 'Resumen' })
      .click();
    const question = page.getByRole('dialog', { name: '¿Descartar los cambios?' });
    await expect(question).toBeVisible();
    await question.getByRole('button', { name: 'Descartar' }).click();

    await expect(page).toHaveURL(/\/admin$/);
  });
});
