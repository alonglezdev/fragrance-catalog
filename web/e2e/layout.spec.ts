import { expect, Locator, Page, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './support/accessibility';

const categoryLinks = [
  ['Dama', '/perfumes?genero=dama'],
  ['Caballero', '/perfumes?genero=caballero'],
  ['Unisex', '/perfumes?genero=unisex'],
  ['Ofertas', '/perfumes?oferta=si'],
  ['Estuches', '/perfumes?estuche=si'],
] as const;

const maxFooterBrands = 6;

const header = (page: Page): Locator => page.getByRole('banner');
const footer = (page: Page): Locator => page.getByRole('contentinfo');
const headerCategories = (page: Page): Locator =>
  header(page).getByRole('navigation', { name: 'Categorías' });

const topOf = async (locator: Locator): Promise<number> => {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return Math.round(box!.y);
};

const expectCategoryLinks = async (navigation: Locator): Promise<void> => {
  for (const [label, href] of categoryLinks) {
    await expect(navigation.getByRole('link', { name: label, exact: true })).toHaveAttribute(
      'href',
      href,
    );
  }
};

test.describe('header and footer on a phone', () => {
  test('keeps the title of the home page on the first screen at 390 px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
    const allPerfumes = page
      .getByRole('main')
      .getByRole('link', { name: 'Ver todos los perfumes' });
    await expect(allPerfumes).toBeInViewport({ ratio: 1 });
    await expect(allPerfumes).toHaveAttribute('href', '/perfumes');
    await expectCategoryLinks(headerCategories(page));
    await expect(header(page).getByRole('searchbox', { name: 'Buscar perfumes' })).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test('slides the categories of the header sideways on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto('/');
    const brandsLink = headerCategories(page).getByRole('link', { name: 'Marcas', exact: true });

    await expect(brandsLink).toHaveAttribute('href', '/marcas');
    await headerCategories(page)
      .getByRole('list')
      .evaluate((list) => {
        list.scrollLeft = list.scrollWidth;
      });

    await expect(brandsLink).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
  });

  test('marks Marcas on the brands page', async ({ page }) => {
    await page.goto('/');

    await headerCategories(page).getByRole('link', { name: 'Marcas', exact: true }).click();

    await expect(page).toHaveURL(/\/marcas$/);
    await expect(
      headerCategories(page).getByRole('link', { name: 'Marcas', exact: true }),
    ).toHaveAttribute('aria-current', 'page');
  });

  test('opens a category, marks it and hides the categories on a perfume', async ({ page }) => {
    await page.goto('/');

    await headerCategories(page).getByRole('link', { name: 'Estuches' }).click();

    await expect(page).toHaveURL(/\/perfumes\?estuche=si$/);
    await expect(headerCategories(page).getByRole('link', { name: 'Estuches' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await page.locator('main a[href^="/perfumes/"]').first().click();
    await expect(page).toHaveURL(/\/perfumes\/[^?]+$/);
    await expect(headerCategories(page)).toHaveCount(0);
  });

  test('stacks the footer columns, with categories and brands side by side', async ({ page }) => {
    await page.goto('/');
    const categories = footer(page).getByRole('navigation', { name: 'Categorías del sitio' });
    const brands = footer(page).getByRole('navigation', { name: 'Marcas populares' });
    const contact = footer(page).getByRole('region', { name: 'Compra y contacto' });
    await footer(page).scrollIntoViewIfNeeded();

    await expectCategoryLinks(categories);
    const brandLinks = brands.locator('a[href^="/perfumes?marca="]');
    await expect(brandLinks).not.toHaveCount(0);
    expect(await brandLinks.count()).toBeLessThanOrEqual(maxFooterBrands);
    await expect(brands.getByRole('link', { name: 'Ver todas las marcas' })).toHaveAttribute(
      'href',
      '/marcas',
    );
    expect(await topOf(brands)).toBe(await topOf(categories));
    expect(await topOf(contact)).toBeGreaterThan(await topOf(categories));
    await expect(footer(page)).toContainText(`© ${new Date().getFullYear()}`);
    await expect(contact).toContainText('Entrega local en Guadalajara');
    await expectNoAccessibilityViolations(page);
  });
});

test.describe('header and footer on a desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });

  test('puts the name and the search in one row and the categories under it', async ({ page }) => {
    await page.goto('/');
    const name = header(page).getByRole('link').first();
    const search = header(page).getByRole('searchbox', { name: 'Buscar perfumes' });

    expect(Math.abs((await topOf(search)) - (await topOf(name)))).toBeLessThan(16);
    await expect(
      header(page).getByRole('link', { name: /^Escríbenos por WhatsApp/ }),
    ).toContainText('WhatsApp');
    expect(await topOf(headerCategories(page))).toBeGreaterThan(await topOf(search));
    await search.fill('lattafa');
    await search.press('Enter');
    await expect(page).toHaveURL(/\/perfumes\?q=lattafa$/);
    await expect(header(page).getByRole('searchbox')).toHaveCount(0);
  });

  test('lays the footer out in four columns', async ({ page }) => {
    await page.goto('/');
    const titles = footer(page).getByRole('heading', { level: 2 });
    await footer(page).scrollIntoViewIfNeeded();

    await expect(titles).toHaveText(['Categorías', 'Marcas populares', 'Compra y contacto']);
    const tops = await Promise.all((await titles.all()).map(topOf));
    expect(new Set(tops).size).toBe(1);
    await expectNoAccessibilityViolations(page);
  });
});
