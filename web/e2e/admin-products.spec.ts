import { APIRequestContext, expect, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './support/accessibility';
import { hasAdminCredentials, missingCredentialsMessage } from './support/credentials';

interface ProductState {
  readonly id: string;
  readonly isHidden: boolean;
  readonly isFeatured: boolean;
  readonly isDiscontinued: boolean;
}

const productsUrl = '/api/admin/products';

async function readProducts(request: APIRequestContext): Promise<ProductState[]> {
  const response = await request.get(`${productsUrl}?IncludeDiscontinued=true`);
  expect(response.ok()).toBe(true);
  return (await response.json()) as ProductState[];
}

async function changeInBatch(
  request: APIRequestContext,
  productIds: string[],
  action: 'Hide' | 'Show' | 'Feature' | 'Unfeature',
): Promise<void> {
  if (productIds.length === 0) {
    return;
  }
  const response = await request.post(`${productsUrl}/batch`, { data: { productIds, action } });
  expect(response.ok()).toBe(true);
}

async function restore(request: APIRequestContext, before: ProductState[]): Promise<void> {
  const ids = (match: (product: ProductState) => boolean) =>
    before.filter(match).map((product) => product.id);
  await changeInBatch(
    request,
    ids((product) => !product.isHidden),
    'Show',
  );
  await changeInBatch(
    request,
    ids((product) => product.isHidden),
    'Hide',
  );
  await changeInBatch(
    request,
    ids((product) => !product.isFeatured),
    'Unfeature',
  );
  await changeInBatch(
    request,
    ids((product) => product.isFeatured),
    'Feature',
  );
}

test.describe('admin products', () => {
  test.skip(!hasAdminCredentials, missingCredentialsMessage);

  test('keeps the filters and the page after a reload', async ({ page }) => {
    await page.goto('/admin/productos');
    await page.getByRole('button', { name: 'Filtros' }).click();
    await page.getByLabel('Género').selectOption({ label: 'Dama' });
    await expect(page).toHaveURL(/genero=dama/);
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await expect(page).toHaveURL(/genero=dama&pagina=2|pagina=2&genero=dama/);

    await page.reload();

    await expect(page.getByRole('button', { name: 'Filtros (1)' })).toBeVisible();
    await page.getByRole('button', { name: 'Filtros (1)' }).click();
    await expect(page.getByLabel('Género')).toHaveValue('Women');
    await expect(page.getByText(/Página 2 de \d+/)).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/admin\/productos\?genero=dama$/);
  });

  test('hides and features several perfumes at once, then leaves them as they were', async ({
    page,
  }) => {
    const before = (await readProducts(page.request))
      .filter((product) => !product.isDiscontinued)
      .slice(0, 2);
    const chosenIds = before.map((product) => product.id);

    try {
      await page.goto('/admin/productos');
      await page.getByRole('button', { name: 'Seleccionar' }).click();
      await expect(page.getByText('Toca los perfumes que quieras cambiar.')).toBeVisible();
      const boxes = page.getByRole('checkbox', { name: /^Seleccionar / });
      await boxes.nth(0).check();
      await boxes.nth(1).check();
      await expect(page.getByText('2 seleccionados')).toBeVisible();
      await expectNoAccessibilityViolations(page);

      await page.getByRole('button', { name: 'Acciones para 2 seleccionados' }).click();
      await page.getByRole('menuitem', { name: 'Ocultar' }).click();
      const dialog = page.getByRole('dialog', { name: '¿Ocultar 2 perfumes del catálogo?' });
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: 'Ocultar 2 perfumes' }).click();
      await expect(page.getByText(/Ocultaste|ya estaba/).first()).toBeVisible();
      await expect(page.getByText('Toca los perfumes que quieras cambiar.')).toBeVisible();

      await boxes.nth(0).check();
      await boxes.nth(1).check();
      await page.getByRole('button', { name: 'Acciones para 2 seleccionados' }).click();
      await page.getByRole('menuitem', { name: 'Destacar' }).click();
      await expect(page.getByText(/Destacaste|ya estaba/).first()).toBeVisible();

      const after = (await readProducts(page.request)).filter((product) =>
        chosenIds.includes(product.id),
      );
      expect(after.every((product) => product.isHidden && product.isFeatured)).toBe(true);
    } finally {
      await restore(page.request, before);
    }

    const restored = (await readProducts(page.request)).filter((product) =>
      chosenIds.includes(product.id),
    );
    expect(restored).toEqual(before.map((product) => expect.objectContaining(product)));
  });
});
