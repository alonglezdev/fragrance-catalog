import { APIRequestContext, expect, test } from '@playwright/test';
import { hasAdminCredentials, missingCredentialsMessage } from './support/credentials';

const storeSettingsUrl = '/api/admin/settings/store';

interface StoreSettings {
  readonly storeName: string;
  readonly whatsAppNumber: string;
  readonly whatsAppMessageTemplate: string;
  readonly instagramUrl: string | null;
  readonly facebookUrl: string | null;
  readonly businessHours: string | null;
}

const readStoreSettings = async (request: APIRequestContext): Promise<StoreSettings> => {
  const response = await request.get(storeSettingsUrl);
  expect(response.ok()).toBe(true);
  return (await response.json()) as StoreSettings;
};

test.describe('store contact in the footer', () => {
  test.skip(!hasAdminCredentials, missingCredentialsMessage);

  let originalSettings: StoreSettings;

  test.beforeEach(async ({ request }) => {
    originalSettings = await readStoreSettings(request);
  });

  test.afterEach(async ({ request }) => {
    const restored = await request.put(storeSettingsUrl, { data: originalSettings });
    expect(restored.ok()).toBe(true);
  });

  test('shows the social links and hours saved in the panel, and hides them once cleared', async ({
    page,
  }) => {
    const storeName = originalSettings.storeName;
    await page.goto('/admin/ajustes');
    await page.getByLabel('Instagram').fill('https://www.instagram.com/tienda.e2e');
    await page.getByLabel('Facebook').fill('https://facebook.com/tienda.e2e');
    await page.getByLabel('Horario de atención').fill('Lunes a sábado de 10 a 7');
    await page.getByRole('button', { name: 'Guardar datos de la tienda' }).click();
    await expect(page.getByText('Guardaste los datos de la tienda.')).toBeVisible();

    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    const instagram = footer.getByRole('link', {
      name: `Instagram de ${storeName} (abre en otra pestaña)`,
    });
    await expect(instagram).toHaveAttribute('href', 'https://www.instagram.com/tienda.e2e');
    await expect(instagram).toHaveAttribute('target', '_blank');
    await expect(
      footer.getByRole('link', { name: `Facebook de ${storeName} (abre en otra pestaña)` }),
    ).toHaveAttribute('href', 'https://facebook.com/tienda.e2e');
    await expect(footer).toContainText('Lunes a sábado de 10 a 7');

    await page.goto('/admin/ajustes');
    await page.getByLabel('Instagram').fill('');
    await page.getByLabel('Facebook').fill('');
    await page.getByLabel('Horario de atención').fill('');
    await page.getByRole('button', { name: 'Guardar datos de la tienda' }).click();
    await expect(page.getByText('Guardaste los datos de la tienda.')).toBeVisible();

    await page.goto('/');
    await expect(footer.getByRole('link', { name: /^Instagram de / })).toHaveCount(0);
    await expect(footer.getByRole('link', { name: /^Facebook de / })).toHaveCount(0);
    await expect(footer).not.toContainText('Lunes a sábado de 10 a 7');
  });

  test('rejects a social link outside its network and keeps the footer as it was', async ({
    page,
  }) => {
    await page.goto('/admin/ajustes');
    await page.getByLabel('Instagram').fill('https://example.com/tienda');
    await page.getByRole('button', { name: 'Guardar datos de la tienda' }).click();

    await expect(
      page.getByText(/El enlace de Instagram debe empezar con https:\/\//),
    ).toBeVisible();
    await expect(page.getByLabel('Instagram')).toHaveAttribute('aria-invalid', 'true');
    const saved = await readStoreSettings(page.request);
    expect(saved.instagramUrl).toBe(originalSettings.instagramUrl);
  });
});
