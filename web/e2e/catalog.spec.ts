import { expect, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './support/accessibility';

interface CatalogProduct {
  readonly slug: string;
  readonly name: string;
  readonly displayName: string;
  readonly brandName: string;
  readonly brandSlug: string;
}

interface CatalogProductDetail extends CatalogProduct {
  readonly whatsAppUrl: string | null;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

test.describe('public catalog', () => {
  test('home page renders on the server and is accessible', async ({ page }) => {
    const response = await page.goto('/');

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test('filters the listing through the address bar and the back button', async ({
    page,
    request,
  }) => {
    const brands = (await (await request.get('/api/catalog/brands')).json()) as CatalogProduct[];
    const brand = brands[0];
    test.skip(!brand, 'La base local no tiene marcas: corre un sync antes de las pruebas e2e.');

    await page.goto('/perfumes');
    await expectNoAccessibilityViolations(page);
    await page.getByRole('button', { name: 'Filtros', exact: true }).click();
    await page.getByLabel('Marca', { exact: true }).selectOption(brand!.slug);

    await expect(page).toHaveURL(new RegExp(`marca=${brand!.slug}`));
    await expect(page.getByRole('list').getByRole('link').first()).toContainText(brand!.name);

    await page.getByLabel('Ordenar por').selectOption({ label: 'Precio: menor a mayor' });
    await expect(page).toHaveURL(/orden=precio-asc/);
    await page.goBack();
    await expect(page).not.toHaveURL(/orden=/);
    await expect(page).toHaveURL(new RegExp(`marca=${brand!.slug}`));
  });

  test('opens a perfume and offers WhatsApp only when the store has a number', async ({
    page,
    request,
  }) => {
    const listing = (await (await request.get('/api/catalog/products?PageSize=1')).json()) as {
      items: CatalogProduct[];
    };
    const first = listing.items[0];
    test.skip(!first, 'La base local no tiene perfumes: corre un sync antes de las pruebas e2e.');
    const detail = (await (
      await request.get(`/api/catalog/products/${first!.slug}`)
    ).json()) as CatalogProductDetail;

    await page.goto('/perfumes');
    await page
      .getByRole('link', { name: new RegExp(escapeRegExp(first!.displayName)) })
      .first()
      .click();

    await expect(page).toHaveURL(new RegExp(`/perfumes/${first!.slug}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(first!.name);
    const buyButton = page.getByRole('link', { name: 'Lo quiero' });
    if (detail.whatsAppUrl) {
      await expect(buyButton).toHaveAttribute('href', detail.whatsAppUrl);
      await expect(buyButton).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+\?text=/);
      await expect(buyButton).toHaveAttribute('target', '_blank');
    } else {
      await expect(buyButton).toHaveCount(0);
    }
    await expectNoAccessibilityViolations(page);
  });

  test('answers 404 for a perfume that does not exist', async ({ page }) => {
    const response = await page.goto('/perfumes/este-perfume-no-existe');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
