import { expect, test } from '@playwright/test';
import { expectNoAccessibilityViolations } from './support/accessibility';
import { hasAdminCredentials, missingCredentialsMessage } from './support/credentials';
import {
  alertReviewIds,
  removeAlertReviewsAddedSince,
  removeSeededLoss,
  SeededLoss,
  seedLoss,
} from './support/seeded-alerts';

const allClearDashboard = {
  lossProducts: { count: 0, examples: [] },
  scheduledLossExceptions: [],
  endingExceptions: { count: 0, examples: [] },
  unreviewedAlerts: { count: 0, examples: [], remainingCount: 0 },
  latestRun: null,
  schedule: {
    isDailySyncOn: true,
    dailySyncTime: '04:00:00',
    nextRunAt: '2099-01-01T10:00:00Z',
    lastSucceededAt: null,
  },
};

test.describe('admin summary and alerts', () => {
  test.skip(!hasAdminCredentials, missingCredentialsMessage);

  let seeded: SeededLoss;
  let reviewsBefore: string[];

  test.beforeEach(() => {
    reviewsBefore = alertReviewIds();
    seeded = seedLoss();
  });

  test.afterEach(() => {
    removeAlertReviewsAddedSince(reviewsBefore);
    removeSeededLoss(seeded);
  });

  test('lists what needs attention and leads from a loss to its exception', async ({ page }) => {
    await page.goto('/admin');

    await expect(
      page.getByRole('heading', { name: /se vende con pérdida|se venden con pérdida/ }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'La actualización diaria está apagada' }),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page);

    await page
      .getByRole('link', { name: /pierdes \$/ })
      .first()
      .click();

    await expect(page).toHaveURL(new RegExp(`/admin/precios/excepciones/${seeded.ruleId}$`));
  });

  test('says all is in order when nothing needs attention', async ({ page }) => {
    await page.route('**/api/admin/dashboard', (route) =>
      route.fulfill({ json: allClearDashboard }),
    );

    await page.goto('/admin');

    await expect(page.getByRole('heading', { name: 'Todo en orden' })).toBeVisible();
    await expect(
      page.getByText('Sin pérdidas, alertas ni excepciones por terminar.'),
    ).toBeVisible();
    await expect(page.getByText('Todavía no hay actualizaciones.')).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test('lowers the counter after reviewing an alert and raises it again on undo', async ({
    page,
  }) => {
    await page.goto('/admin/alertas');
    const alertsLink = page
      .getByRole('navigation', { name: 'Secciones del panel' })
      .filter({ visible: true })
      .getByRole('link', { name: /^Alertas, \d+ sin revisar$/ });
    await expect(alertsLink).toBeVisible();
    const before = Number(
      /(\d+) sin revisar/.exec((await alertsLink.getAttribute('aria-label')) ?? '')?.[1],
    );
    await expectNoAccessibilityViolations(page);

    await page
      .getByRole('button', { name: /^Ya lo revisé/ })
      .first()
      .click();

    const expectedName = before - 1 === 0 ? 'Alertas' : `Alertas, ${before - 1} sin revisar`;
    await expect(
      page
        .getByRole('navigation', { name: 'Secciones del panel' })
        .filter({ visible: true })
        .getByRole('link', {
          name: expectedName,
          exact: true,
        }),
    ).toBeVisible();
    await expect(page.getByText(/^Revisada por /).first()).toBeAttached();

    await page.getByRole('button', { name: 'Deshacer' }).click();

    await expect(
      page
        .getByRole('navigation', { name: 'Secciones del panel' })
        .filter({ visible: true })
        .getByRole('link', { name: `Alertas, ${before} sin revisar`, exact: true }),
    ).toBeVisible();
  });
});
