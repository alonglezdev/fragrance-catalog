/** Address of the product list of the panel. */
export const adminProductsPath = '/admin/productos';

/** Address of the pricing page of the panel. */
export const adminPricingPath = '/admin/precios';

/** Address of the screen that changes the general profit. */
export const adminGeneralProfitPath = '/admin/precios/ganancia-general';

/** Address of the screen that creates an exception; `?perfume=<id>` chooses the perfume beforehand. */
export const adminNewExceptionPath = '/admin/precios/excepciones/nueva';

/** Address of the screen that edits an exception. */
export function adminExceptionPath(ruleId: string): string {
  return `/admin/precios/excepciones/${encodeURIComponent(ruleId)}`;
}

/** Address of the alerts page of the panel. */
export const adminAlertsPath = '/admin/alertas';

/** Address of the updates page of the panel, where the catalog is brought from the supplier and its history is kept. */
export const adminSyncPath = '/admin/actualizaciones';

/** Address of the settings page of the panel, where the daily sync is switched on. */
export const adminSettingsPath = '/admin/ajustes';

/** Query param that opens the product list already searching, as the links of the alerts do. */
export const productSearchParam = 'q';

/** Query param that opens a new exception with a perfume already chosen. */
export const pricingProductParam = 'perfume';

/** Query param with the step of a pricing change, so the back button of the browser moves between steps. */
export const pricingStepParam = 'paso';

/** Value of the step param while the review of a pricing change is on screen. */
export const pricingReviewStep = 'revision';
