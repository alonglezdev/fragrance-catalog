import { Routes } from '@angular/router';
import { focusedRouteData } from '../../../core/navigation/focused-route';
import { unsavedChangesGuard } from '../../../core/unsaved-changes/unsaved-changes.guard';
import { PricingStore } from './data-access/pricing.store';

/**
 * Pricing screens of the panel. They share one store, so the configuration loads once and a change can move from a
 * form to its review without being lost. The editing screens are focused: they hide the section bar of the phone and ask before unsaved changes are lost.
 */
export const pricingRoutes: Routes = [
  {
    path: '',
    providers: [PricingStore],
    children: [
      {
        path: '',
        title: 'Precios · Panel',
        loadComponent: () =>
          import('./pages/pricing-summary-page.component').then(
            (module) => module.PricingSummaryPage,
          ),
      },
      {
        path: 'ganancia-general',
        title: 'Ganancia general · Panel',
        data: focusedRouteData,
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/general-profit-page.component').then(
            (module) => module.GeneralProfitPage,
          ),
      },
      {
        path: 'excepciones/nueva',
        title: 'Nueva excepción · Panel',
        data: focusedRouteData,
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/exception-page.component').then((module) => module.ExceptionPage),
      },
      {
        path: 'excepciones/:ruleId',
        title: 'Editar excepción · Panel',
        data: focusedRouteData,
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./pages/exception-page.component').then((module) => module.ExceptionPage),
      },
    ],
  },
];
