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
  let applicationErrors: string[];

  test.beforeEach(({ page }) => {
    applicationErrors = [];
    page.on('console', (message) => {
      if (message.type() === 'error' && message.text().startsWith('ERROR')) {
        applicationErrors.push(message.text());
      }
    });
  });

  test.afterEach(() => {
    expect(applicationErrors).toEqual([]);
  });

  test('home page renders on the server and is accessible', async ({ page }) => {
    const response = await page.goto('/');

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test('shows perfumes on the first screen of a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const firstCard = page.getByRole('main').getByRole('link', { name: /\$/ }).first();

    await expect(firstCard).toBeInViewport();
  });

  test('goes from the popular brands to every brand and to the perfumes of one', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: 'Ver todas las marcas' }).click();

    await expect(page).toHaveURL(/\/marcas$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Marcas' })).toBeVisible();
    await expectNoAccessibilityViolations(page);

    await page
      .getByRole('navigation', { name: 'Marcas por letra' })
      .getByRole('link', { name: 'A', exact: true })
      .click();
    await expect(page).toHaveURL(/\/marcas#brands-a$/);

    const brandLink = page
      .getByRole('region', { name: 'A', exact: true })
      .getByRole('link')
      .first();
    const brandName = (await brandLink.textContent())?.trim() ?? '';
    await brandLink.click();

    await expect(page).toHaveURL(/\/perfumes\?marca=/);
    await expect(page).toHaveTitle(new RegExp(escapeRegExp(brandName)));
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
    await page.getByRole('dialog').getByLabel('Marca', { exact: true }).selectOption(brand!.slug);

    await expect(page).toHaveURL(new RegExp(`marca=${brand!.slug}`));
    await page.getByRole('button', { name: /^Ver .*perfumes?$/ }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Filtros 1 activo$/ })).toBeVisible();
    await expect(page.getByRole('main').getByRole('list').getByRole('link').first()).toContainText(
      brand!.name,
    );

    await page.getByLabel('Ordenar por').selectOption({ label: 'Precio, menor a mayor' });
    await expect(page).toHaveURL(/orden=precio-asc/);
    await page.goBack();
    await expect(page).not.toHaveURL(/orden=/);
    await expect(page).toHaveURL(new RegExp(`marca=${brand!.slug}`));

    await page.getByRole('button', { name: `Quitar filtro ${brand!.name}` }).click();
    await expect(page).not.toHaveURL(/marca=/);
  });

  test('keeps what the customer types, even with a pause after a space', async ({ page }) => {
    await page.goto('/perfumes');
    const search = page.getByRole('searchbox', { name: 'Buscar por perfume o marca' });

    await search.pressSequentially('lattafa ');
    await expect(page).toHaveURL(/q=lattafa$/);
    await search.pressSequentially('asad');

    await expect(page).toHaveURL(/q=lattafa(%20|\+)asad$/);
    await expect(search).toHaveValue('lattafa asad');
  });

  test('marks an inverted price range in its fields and keeps the perfumes', async ({ page }) => {
    await page.goto('/perfumes');
    await page.getByRole('button', { name: 'Filtros', exact: true }).click();
    const panel = page.getByRole('dialog');

    await panel.getByLabel('Desde').fill('2000');
    await panel.getByLabel('Hasta').fill('500');

    await expect(panel.getByRole('alert')).toContainText('no puede ser mayor');
    await expect(panel.getByLabel('Desde')).toHaveAttribute('aria-invalid', 'true');
    await expect(panel.getByLabel('Hasta')).toHaveAttribute('aria-invalid', 'true');
    await expectNoAccessibilityViolations(page);
    await panel.getByRole('button', { name: /^Ver / }).click();
    await expect(page.locator('main a[href^="/perfumes/"]')).toHaveCount(24);
    await expect(page.getByText('No pudimos cargar')).toHaveCount(0);
  });

  test('clears the filters without losing the search and the order', async ({ page }) => {
    await page.goto('/perfumes?q=lattafa&genero=caballero&orden=precio-asc');
    await page.getByRole('button', { name: /^Filtros/ }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Limpiar filtros' }).click();

    await expect(page).toHaveURL(/\/perfumes\?q=lattafa&orden=precio-asc$/);
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Borrar búsqueda' }).click();
    await expect(page).toHaveURL(/\/perfumes\?orden=precio-asc$/);
    await expect(page.getByRole('searchbox')).toHaveValue('');
  });

  test('shows only gift sets with the estuche filter and removes it from its chip', async ({
    page,
  }) => {
    await page.goto('/perfumes');
    await page.getByRole('button', { name: 'Filtros', exact: true }).click();
    await page.getByRole('dialog').getByRole('checkbox', { name: 'Solo estuches' }).check();

    await expect(page).toHaveURL(/estuche=si/);
    await page.getByRole('button', { name: /^Ver .*perfumes?$/ }).click();
    const cards = page.locator('main a[href^="/perfumes/"]');
    await expect(cards.first()).toBeVisible();
    for (const card of await cards.all()) {
      await expect(card).toContainText(/Estuche de \d+ piezas/);
    }
    await expect(page).toHaveTitle(/^Perfumes en estuche/);

    await page.getByRole('button', { name: 'Quitar filtro Solo estuches' }).click();
    await expect(page).not.toHaveURL(/estuche=/);
  });

  test('goes back over filters but not over each pause of a search', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    const search = page.getByRole('searchbox', { name: 'Buscar por perfume o marca' });
    await search.pressSequentially('lat');
    await expect(page).toHaveURL(/q=lat$/);
    await search.pressSequentially('tafa');
    await expect(page).toHaveURL(/q=lattafa$/);
    await page.getByLabel('Ordenar por').selectOption({ label: 'Precio, menor a mayor' });
    await expect(page).toHaveURL(/orden=precio-asc/);

    await page.goBack();
    await expect(page).toHaveURL(/\/perfumes\?q=lattafa$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test('describes a filtered link in the page the server sends', async ({ request }) => {
    const brands = (await (await request.get('/api/catalog/brands')).json()) as CatalogProduct[];
    const brand = brands.find(({ name }) => /^[\w ]+$/.test(name));
    test.skip(!brand, 'La base local no tiene marcas: corre un sync antes de las pruebas e2e.');

    const html = await (
      await request.get(`/perfumes?marca=${brand!.slug}&genero=caballero`)
    ).text();

    const title = `Perfumes ${brand!.name} para caballero`;
    expect(html).toContain(`<title>${title}`);
    expect(html).toContain(`property="og:title" content="${title}`);
    expect(html).toContain(`name="description" content="${title}, con precios claros.`);
    expect(html).toMatch(/property="og:url" content="[^"]*marca=/);
  });

  test('returns to the same place after looking at a perfume', async ({ page }) => {
    await page.goto('/perfumes');
    const perfume = page.locator('main a[href^="/perfumes/"]').nth(16);
    await perfume.scrollIntoViewIfNeeded();
    const placeBefore = await page.evaluate(() => window.scrollY);
    await perfume.click();
    await expect(page).toHaveURL(/\/perfumes\/.+/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goBack();

    await expect
      .poll(() => page.evaluate((before) => Math.abs(window.scrollY - before), placeBefore))
      .toBeLessThan(5);
  });

  test('draws every card again when a filter comes and goes', async ({ page }) => {
    await page.goto('/perfumes?genero=caballero');
    await page.getByRole('button', { name: 'Quitar filtro Caballero' }).click();
    await expect(page).not.toHaveURL(/genero=/);
    await expect(page.locator('main a[href^="/perfumes/"]')).toHaveCount(24);

    await page.goBack();

    await expect(page).toHaveURL(/genero=caballero/);
    await expect(page.locator('main a[href^="/perfumes/"]')).toHaveCount(24);
    for (const card of await page.locator('main a[href^="/perfumes/"]').all()) {
      await expect(card).toContainText('$');
    }
  });

  test('draws the cards that trade places when the order changes', async ({ page }) => {
    await page.goto('/perfumes?q=lattafa');
    const order = page.getByLabel('Ordenar por');
    const cards = page.locator('main a[href^="/perfumes/"]');
    for (const label of ['Precio, menor a mayor', 'Precio, mayor a menor', 'Nombre']) {
      await order.selectOption({ label });
      await page.waitForLoadState('networkidle');
      for (const card of await cards.all()) {
        await expect(card).toContainText('$');
      }
    }
  });

  test('skips to the content without losing the filters', async ({ page }) => {
    await page.goto('/perfumes?genero=dama');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/perfumes\?genero=dama$/);
    await expect(page.locator('main')).toBeFocused();
  });

  test('sends a page that does not exist to the last one', async ({ page }) => {
    await page.goto('/perfumes?genero=dama&pagina=999');

    await expect(page).not.toHaveURL(/pagina=999/);
    await expect(page).toHaveURL(/genero=dama&pagina=\d+$/);
    await expect(page.getByRole('button', { name: 'Siguiente' })).toBeDisabled();
  });

  test('never grows wider than a phone, not even on a middle page', async ({ page, request }) => {
    const listing = (await (await request.get('/api/catalog/products?PageSize=24')).json()) as {
      totalPages: number;
    };
    const middlePage = Math.ceil(listing.totalPages / 2);

    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/perfumes?pagina=${middlePage}`);
      const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(contentWidth).toBeLessThanOrEqual(width);
    }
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
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(first!.displayName);
    await expect(page).toHaveTitle(
      new RegExp(
        `^${escapeRegExp(first!.brandName)} .*${escapeRegExp(first!.displayName)}|^${escapeRegExp(first!.displayName)}`,
      ),
    );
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

  test('goes back from a perfume to the listing with the filters and order the customer chose', async ({
    page,
  }) => {
    await page.goto('/perfumes?genero=dama&orden=precio-asc');
    const firstCard = page.locator('app-product-card a').first();
    test.skip(!(await firstCard.count()), 'La base local no tiene perfumes de dama.');
    await firstCard.click();
    await expect(page).toHaveURL(/\/perfumes\/[^?]+$/);

    await page.getByRole('link', { name: 'Volver a los perfumes' }).click();

    await expect(page).toHaveURL(/\/perfumes\?genero=dama&orden=precio-asc$/);
  });

  test('goes back to the listing with its filters after going through a related perfume', async ({
    page,
  }) => {
    await page.goto('/perfumes?genero=dama&orden=precio-asc');
    const firstCard = page.locator('app-product-card a').first();
    test.skip(!(await firstCard.count()), 'La base local no tiene perfumes de dama.');
    await firstCard.click();
    await expect(page).toHaveURL(/\/perfumes\/[^?]+$/);
    const firstPerfumeUrl = page.url();
    const relatedCard = page.locator('app-related-products a').first();
    await relatedCard.scrollIntoViewIfNeeded();
    test.skip(!(await relatedCard.count()), 'El perfume no tiene relacionados en la base local.');
    await relatedCard.click();
    await expect(page).not.toHaveURL(firstPerfumeUrl);

    await page.getByRole('link', { name: 'Volver a los perfumes' }).click();

    await expect(page).toHaveURL(/\/perfumes\?genero=dama&orden=precio-asc$/);
  });

  test('answers 404 for a perfume that does not exist', async ({ page }) => {
    const response = await page.goto('/perfumes/este-perfume-no-existe');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
