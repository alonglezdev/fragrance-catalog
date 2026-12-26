import { expect, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './support/accessibility';
import { hasAdminCredentials, missingCredentialsMessage } from './support/credentials';

const sections: readonly { link: string | RegExp; title: string; url: RegExp }[] = [
  { link: 'Resumen', title: 'Resumen', url: /\/admin$/ },
  { link: 'Productos', title: 'Productos', url: /\/admin\/productos$/ },
  { link: 'Precios', title: 'Precios', url: /\/admin\/precios$/ },
  { link: /^Alertas(, \d+ sin revisar)?$/, title: 'Alertas', url: /\/admin\/alertas$/ },
  { link: 'Actualizar', title: 'Actualizaciones', url: /\/admin\/actualizaciones$/ },
  { link: 'Ajustes', title: 'Ajustes', url: /\/admin\/ajustes$/ },
];

test.describe('admin navigation', () => {
  test.skip(!hasAdminCredentials, missingCredentialsMessage);

  test('reaches every section from the bar, each with its title in the same place', async ({
    page,
  }) => {
    await page.goto('/admin');
    const navigation = page.getByRole('navigation', { name: 'Secciones del panel' });
    let titleTop: number | null = null;

    for (const section of sections) {
      await navigation.getByRole('link', { name: section.link, exact: true }).click();
      await expect(page).toHaveURL(section.url);
      const title = page.getByRole('heading', { level: 1, name: section.title, exact: true });
      await expect(title).toBeVisible();
      await expect(
        navigation.getByRole('link', { name: section.link, exact: true }),
      ).toHaveAttribute('aria-current', 'page');
      const top = (await title.boundingBox())?.y ?? null;
      titleTop ??= top;
      expect(top).toBe(titleTop);
      await page.waitForLoadState('networkidle');
      await expectNoAccessibilityViolations(page);
    }
  });
});
