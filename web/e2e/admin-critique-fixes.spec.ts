import { expect, Locator, Page, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './support/accessibility';
import { hasAdminCredentials, missingCredentialsMessage } from './support/credentials';

const phone = { width: 390, height: 844 };
const minTouchHeight = 44;
const firstListedChanges = 100;

const expectFocusedAndVisible = async (field: Locator): Promise<void> => {
  await expect(field).toBeFocused();
  await expect(field).toBeInViewport({ ratio: 1 });
  await expect(field).toHaveAttribute('aria-invalid', 'true');
};

const goToTheEndOfThePage = (page: Page): Promise<void> =>
  page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

test.describe('admin forms and review on a phone', () => {
  test.skip(!hasAdminCredentials, missingCredentialsMessage);
  test.use({ viewport: phone });

  test('takes the administrator to the first missing field of an exception', async ({ page }) => {
    await page.goto('/admin/precios/excepciones/nueva');
    const next = page.getByRole('button', { name: 'Siguiente: ver qué cambia' });
    const search = page.getByLabel('Buscar perfume');
    await expect(search).toBeVisible();
    await goToTheEndOfThePage(page);
    await expect(search).not.toBeInViewport();

    await next.click();

    await expectFocusedAndVisible(search);
    await expectNoAccessibilityViolations(page);

    await search.fill('eros');
    await page
      .getByRole('list', { name: 'Perfumes encontrados' })
      .getByRole('button')
      .first()
      .click();
    await goToTheEndOfThePage(page);
    await next.click();

    await expectFocusedAndVisible(page.getByLabel('Monto', { exact: true }));
  });

  test('takes the administrator to the empty field of the general profit', async ({ page }) => {
    await page.goto('/admin/precios/ganancia-general');
    const minProfit = page.getByLabel('Avisarme si gano menos de');
    await minProfit.fill('');
    await page.evaluate(() => window.scrollTo(0, 0));

    await page.getByRole('button', { name: 'Revisar cambios' }).click();

    await expectFocusedAndVisible(minProfit);
  });

  test('sums up the risk of a big change and lists every perfume on request', async ({ page }) => {
    await page.goto('/admin/precios/ganancia-general');
    await page.locator('label', { hasText: 'Un mismo porcentaje' }).click();
    await page.getByLabel('Porcentaje de ganancia').fill('1');
    await page.getByRole('button', { name: 'Revisar cambios' }).click();

    const heading = page.getByRole('heading', { name: /^Cambian [\d,]+ perfumes$/ });
    await expect(heading).toBeVisible();
    const changedCount = Number((await heading.innerText()).replace(/\D/g, ''));
    expect(changedCount).toBeGreaterThan(firstListedChanges);
    const section = page.getByRole('region', { name: /^Cambian/ });
    const riskOf = async (label: string): Promise<number> =>
      Number(
        await section
          .getByText(label, { exact: true })
          .locator('xpath=following-sibling::dd')
          .innerText(),
      );
    expect(await riskOf('Con pérdida')).toBe(0);
    expect(await riskOf('Con ganancia baja')).toBeGreaterThan(0);
    await expect(section.getByRole('listitem')).toHaveCount(firstListedChanges);
    await expect(section.getByRole('listitem').first()).toContainText('Hoy');
    await expect(section.getByRole('listitem').first()).toContainText('Después');
    await expect(section.locator('s')).toHaveCount(0);
    await expectNoAccessibilityViolations(page);

    await section.getByRole('button', { name: /^Ver los [\d,]+ restantes$/ }).click();

    await expect(section.getByRole('listitem')).toHaveCount(changedCount);
  });

  test('gives every checkbox enough height to touch it', async ({ page }) => {
    await page.goto('/admin/precios/excepciones/nueva');
    const label = page.locator('label', { hasText: 'Mostrar como oferta' });
    await expect(label).toBeVisible();

    const box = await label.boundingBox();

    expect(box?.height).toBeGreaterThanOrEqual(minTouchHeight);
    await label.click();
    await expect(page.getByRole('checkbox', { name: 'Mostrar como oferta' })).toBeChecked();
  });

  test('keeps the links saved with the old low profit filter', async ({ page }) => {
    await page.goto('/admin/productos?ganancia=baja&q=eros');

    await expect(page).toHaveURL(/\/admin\/productos\?q=eros&mostrar=ganancia-baja$/);
  });
});
