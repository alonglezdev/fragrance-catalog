import { expect, Route, test } from '@playwright/test';
import { hasAdminCredentials, missingCredentialsMessage } from './support/credentials';

const runningSync = (percentComplete: number) => ({
  status: 'Running',
  runId: '00000000-0000-0000-0000-000000000001',
  stage: 'DownloadingProducts',
  totalProductCount: 1000,
  processedProductCount: percentComplete * 10,
  errorCount: 0,
  percentComplete,
  startedAt: new Date().toISOString(),
  estimatedRemainingSeconds: 120,
});

const interruptedRun = {
  id: '00000000-0000-0000-0000-000000000001',
  startedAt: '2026-12-26T10:00:00Z',
  finishedAt: '2026-12-26T10:10:00Z',
  trigger: 'Manual',
  status: 'Failed',
  createdCount: 0,
  priceChangedCount: 0,
  discontinuedCount: 0,
  reactivatedCount: 0,
  errorCount: 0,
  stage: 'DownloadingProducts',
  totalProductCount: 1000,
  processedProductCount: 800,
  failureReason: 'Interrupted',
};

const nothingRunning = (route: Route) => route.fulfill({ status: 204 });

test.describe('admin sync', () => {
  test.skip(!hasAdminCredentials, missingCredentialsMessage);

  test('follows a sync that gets interrupted and announces it as such, without touching the real sync', async ({
    page,
  }) => {
    const startRequests: string[] = [];
    const currentAnswers = [runningSync(30), runningSync(80)];
    let isQueued = false;
    let currentRequestsAfterEnd = 0;
    let hasEnded = false;

    await page.route('**/api/admin/sync', async (route) => {
      startRequests.push(route.request().method());
      isQueued = true;
      await route.fulfill({ status: 202 });
    });
    await page.route('**/api/admin/sync/current', async (route) => {
      if (hasEnded) {
        currentRequestsAfterEnd++;
      }
      const next = isQueued ? currentAnswers.shift() : undefined;
      if (!next) {
        hasEnded = isQueued;
        return nothingRunning(route);
      }
      return route.fulfill({ json: next });
    });

    await page.route('**/api/admin/sync/runs?*', (route) =>
      route.fulfill({
        json: { items: [interruptedRun], totalCount: 1, page: 1, pageSize: 1, totalPages: 1 },
      }),
    );

    await page.goto('/admin/actualizaciones');
    const startButton = page.getByRole('button', { name: 'Actualizar ahora' });
    await expect(startButton).toBeEnabled();
    await startButton.click();

    await expect(startButton).toBeDisabled();
    const progress = page.getByRole('progressbar', { name: 'Avance de la actualización' });
    await expect(progress).toHaveAttribute('aria-valuenow', '30');
    await expect(progress).toHaveAttribute('aria-valuenow', '80');
    await expect(
      page.getByText(
        'Actualización interrumpida. Revisó 800 de 1,000 perfumes. No cambió ningún precio ni perfume.',
      ),
    ).toBeVisible();
    await expect(page.getByText(/finalizada\./)).toHaveCount(0);
    await expect(progress).toHaveCount(0);
    await expect(startButton).toBeEnabled();

    await page.waitForTimeout(7000);
    expect(currentRequestsAfterEnd).toBe(0);
    expect(startRequests).toEqual(['POST']);
  });
});
