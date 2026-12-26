import { APIRequestContext, expect, test } from '@playwright/test';
import { formatPrice } from '../src/app/shared/util/format-price';
import { expectNoAccessibilityViolations } from './support/accessibility';
import { hasAdminCredentials, missingCredentialsMessage } from './support/credentials';

const pricingUrl = '/api/admin/pricing';
const pricingSettingsUrl = '/api/admin/settings/pricing';
const rangesUrl = '/api/admin/pricing/ranges';

interface Rule {
  readonly id: string;
  readonly scope: string;
  readonly targetId: string;
  readonly isActive: boolean;
}

interface Product {
  readonly id: string;
  readonly name: string;
  readonly cost: number;
  readonly brandName: string;
  readonly appliedRuleType: string;
  readonly isAvailable: boolean;
  readonly isHidden: boolean;
  readonly isDiscontinued: boolean;
}

interface Brand {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
}

interface Range {
  readonly minCost: number;
  readonly maxCost: number | null;
  readonly action: string;
  readonly value: number;
}

const readJson = async <T>(request: APIRequestContext, url: string): Promise<T> => {
  const response = await request.get(url);
  expect(response.ok()).toBe(true);
  return (await response.json()) as T;
};

const ruleIds = async (request: APIRequestContext): Promise<string[]> =>
  (await readJson<{ rules: Rule[] }>(request, pricingUrl)).rules.map((rule) => rule.id);

const isGeneralPrice = (product: Product): boolean =>
  product.appliedRuleType === 'BaseRange' || product.appliedRuleType === 'BasePercent';

const isInCatalog = (product: Product): boolean =>
  product.isAvailable && !product.isHidden && !product.isDiscontinued;

const brandWithoutException = async (request: APIRequestContext): Promise<Brand> => {
  const { rules } = await readJson<{ rules: Rule[] }>(request, pricingUrl);
  const products = await readJson<Product[]>(request, '/api/admin/products');
  const brands = await readJson<Brand[]>(request, '/api/admin/brands');
  const brandsWithRule = new Set(
    rules.filter((rule) => rule.scope === 'Brand' && rule.isActive).map((rule) => rule.targetId),
  );
  const brand = brands.find(
    (candidate) =>
      !brandsWithRule.has(candidate.id) &&
      products.some(
        (product) =>
          product.brandName === candidate.name && isGeneralPrice(product) && isInCatalog(product),
      ),
  );
  if (!brand) {
    throw new Error('No hay una marca sin excepción con perfumes visibles para la prueba.');
  }
  return brand;
};

const perfumeWithoutException = async (request: APIRequestContext): Promise<Product> => {
  const products = await readJson<Product[]>(request, '/api/admin/products');
  const perfume = products.find(
    (product) => isGeneralPrice(product) && isInCatalog(product) && product.cost > lossPrice,
  );
  if (!perfume) {
    throw new Error('No hay un perfume sin excepción para la prueba.');
  }
  return perfume;
};

const lossPrice = 1;

test.describe('admin pricing', () => {
  test.skip(!hasAdminCredentials, missingCredentialsMessage);

  let originalSettings: unknown;
  let originalRanges: Range[];
  let originalRuleIds: string[];

  test.beforeEach(async ({ request }) => {
    originalSettings = await readJson(request, pricingSettingsUrl);
    originalRanges = (await readJson<{ ranges: Range[] }>(request, pricingUrl)).ranges.map(
      ({ minCost, maxCost, action, value }) => ({ minCost, maxCost, action, value }),
    );
    originalRuleIds = await ruleIds(request);
  });

  test.afterEach(async ({ request }) => {
    const createdIds = (await ruleIds(request)).filter((id) => !originalRuleIds.includes(id));
    for (const id of createdIds) {
      const deleted = await request.delete(`${pricingUrl}/rules/${id}`);
      expect(deleted.ok()).toBe(true);
    }
    const restoredRanges = await request.put(rangesUrl, { data: originalRanges });
    expect(restoredRanges.ok()).toBe(true);
    const restoredSettings = await request.put(pricingSettingsUrl, { data: originalSettings });
    expect(restoredSettings.ok()).toBe(true);
  });

  test('changes the general profit only after the review', async ({ page }) => {
    await page.goto('/admin/precios/ganancia-general');
    await expect(page.getByRole('heading', { name: 'Ganancia general', level: 1 })).toBeVisible();
    await expectNoAccessibilityViolations(page);

    const minProfit = page.getByLabel('Avisarme si gano menos de');
    const newMinProfit = Number(await minProfit.inputValue()) + 1;
    await minProfit.fill(String(newMinProfit));
    await page.getByRole('button', { name: 'Revisar cambios' }).click();

    await expect(page.getByRole('heading', { name: 'Revisar cambios', level: 1 })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/precios\/ganancia-general\?paso=revision$/);
    await expect(page.getByText('Nada se ha guardado todavía')).toBeVisible();
    await expectNoAccessibilityViolations(page);

    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Ganancia general', level: 1 })).toBeVisible();
    await expect(minProfit).toHaveValue(String(newMinProfit));
    await page.getByRole('button', { name: 'Revisar cambios' }).click();
    await expect(page.getByRole('heading', { name: 'Revisar cambios', level: 1 })).toBeVisible();
    const savedPricing: string[] = [];
    page.on('request', (sent) => {
      if (sent.method() === 'PUT' && sent.url().includes('/api/admin/')) {
        savedPricing.push(new URL(sent.url()).pathname);
      }
    });
    await page.getByRole('button', { name: 'Guardar cambios' }).click();

    await expect(page.getByText('Guardaste la ganancia general.')).toBeVisible();
    expect(savedPricing).toEqual(['/api/admin/pricing/general']);
    await expect(page).toHaveURL(/\/admin\/precios$/);
    const minProfitRow = page.getByText('Avisarme si gano menos de', { exact: true }).locator('..');
    await expect(minProfitRow).toContainText(`$${newMinProfit}`);
  });

  test('creates a brand offer, shows it crossed out in the catalog and deletes it', async ({
    page,
    request,
  }) => {
    const brand = await brandWithoutException(request);

    await page.goto('/admin/precios/excepciones/nueva');
    await expect(page.getByText('Paso 1 de 2')).toBeVisible();
    await page.locator('label', { hasText: 'Una marca' }).click();
    await expect(page.getByRole('radio', { name: 'Una marca' })).toBeChecked();
    await page.getByLabel('Buscar marca').fill(brand.name);
    await page
      .getByRole('list', { name: 'Marcas encontradas' })
      .getByRole('button', { name: brand.name, exact: true })
      .click();
    await page.locator('label', { hasText: 'Costo + un monto' }).click();
    await page.getByLabel('Monto', { exact: true }).fill('1');
    await page.getByRole('checkbox', { name: 'Mostrar como oferta' }).check();
    await expect(page.getByText('Con esta excepción')).toBeVisible();
    await expectNoAccessibilityViolations(page);
    await page.getByRole('button', { name: 'Siguiente: ver qué cambia' }).click();

    await expect(page.getByRole('heading', { name: 'Revisar cambios', level: 1 })).toBeVisible();
    await expect(page.getByText('Oferta', { exact: true }).filter({ visible: true })).toBeVisible();
    await expect(page.locator('main').getByText(brand.name, { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Lo que cuesta + $1', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Guardar excepción' }).click();

    await expect(page.getByText('Creaste la excepción.')).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/precios$/);

    await page.goto(`/perfumes?marca=${brand.slug}`);
    await expect(page.locator('main s').first()).toBeVisible();
    await expect(page.getByText('Oferta', { exact: true }).first()).toBeVisible();

    await page.goto('/admin/precios');
    await page.getByRole('button', { name: `Acciones de la excepción de ${brand.name}` }).click();
    await page.getByRole('menuitem', { name: 'Eliminar' }).click();
    await expect(page.getByRole('heading', { name: 'Revisar cambios', level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'Eliminar excepción' }).click();

    await expect(page.getByText('Eliminaste la excepción.')).toBeVisible();
    expect(await ruleIds(request)).toEqual(originalRuleIds);
  });

  test('asks before saving a price below cost and warns on the card what it loses', async ({
    page,
    request,
  }) => {
    const perfume = await perfumeWithoutException(request);
    const loss = formatPrice(perfume.cost - lossPrice);

    await page.goto(`/admin/precios/excepciones/nueva?perfume=${perfume.id}`);
    await expect(page.getByText('Paso 1 de 2')).toBeVisible();
    await page.locator('label', { hasText: 'Precio fijo' }).click();
    await page.getByLabel('Precio', { exact: true }).fill(String(lossPrice));
    await page.getByRole('button', { name: 'Siguiente: ver qué cambia' }).click();

    await expect(page.getByRole('heading', { name: 'Revisar cambios', level: 1 })).toBeVisible();
    await expect(page.getByText(`Pierdes ${loss} con este precio`)).toBeVisible();
    await page.getByRole('button', { name: 'Guardar excepción' }).click();

    const question = page.getByRole('dialog', { name: '¿Vender con pérdida?' });
    await expect(question).toBeVisible();
    await expect(question).toContainText(`Pierdes ${loss} en total.`);
    await expectNoAccessibilityViolations(page);
    await question.getByRole('button', { name: 'Revisar de nuevo' }).click();
    await expect(question).toBeHidden();
    expect(await ruleIds(request)).toEqual(originalRuleIds);

    await page.getByRole('button', { name: 'Guardar excepción' }).click();
    await question.getByRole('button', { name: 'Sí, vender con pérdida' }).click();

    await expect(page.getByText('Creaste la excepción.')).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/precios$/);
    await expect(page.getByText(`Pierdes ${loss} en este perfume`)).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test('opens step 1 when the address of the review is opened without a change', async ({
    page,
  }) => {
    await page.goto('/admin/precios/excepciones/nueva?paso=revision');

    await expect(page.getByText('Paso 1 de 2')).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/precios\/excepciones\/nueva$/);
  });

  test('hides the section bar on the editing pages', async ({ page }) => {
    const sectionBar = page.getByRole('navigation', { name: 'Secciones del panel' });

    await page.goto('/admin/precios');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(sectionBar).toBeVisible();

    for (const path of ['/admin/precios/ganancia-general', '/admin/precios/excepciones/nueva']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(sectionBar).toBeHidden();
    }
  });

  test('folds each range into a line that opens to edit it on a phone', async ({ page }) => {
    await page.goto('/admin/precios/ganancia-general');
    await page.locator('label', { hasText: 'Según lo que cuesta' }).click();
    const addRange = page.getByRole('button', { name: 'Agregar rango' });
    await expect(addRange).toBeVisible();
    const rangeLines = page.getByRole('button', { name: /^Rango \d+:/ });
    const savedRangeCount = await rangeLines.count();

    await addRange.click();

    await expect(rangeLines).toHaveCount(savedRangeCount + 1);
    const newRange = page.getByRole('button', {
      name: new RegExp(`^Rango ${savedRangeCount + 1}:`),
    });
    await expect(newRange).toHaveAttribute('aria-expanded', 'true');
    test.skip(savedRangeCount === 0, 'No hay rangos guardados para probar uno plegado.');
    const firstRange = page.getByRole('button', { name: /^Rango 1:/ });
    const firstRangeCost = page.getByLabel('Costo desde, rango 1');
    await expect(firstRange).toHaveAttribute('aria-expanded', 'false');
    await expect(firstRangeCost).toBeHidden();
    await firstRange.click();
    await expect(firstRange).toHaveAttribute('aria-expanded', 'true');
    await expect(firstRangeCost).toBeVisible();
  });

  test('main admin pages are accessible', async ({ page }) => {
    for (const path of [
      '/admin',
      '/admin/productos',
      '/admin/precios',
      '/admin/alertas',
      '/admin/ajustes',
    ]) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expectNoAccessibilityViolations(page);
    }
  });
});
