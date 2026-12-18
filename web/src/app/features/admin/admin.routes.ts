import { Routes } from '@angular/router';
import { adminGuard, anonymousOnlyGuard } from '../../core/auth/admin.guard';
import { unsavedChangesGuard } from '../../core/unsaved-changes/unsaved-changes.guard';

/**
 * Routes of the admin panel: the sign-in page, and the six sections behind the session guard inside the panel shell.
 * The old addresses of the updates section, under /admin/sync, lead to the new ones.
 */
export const adminRoutes: Routes = [
  {
    path: 'login',
    title: 'Entrar al panel',
    canActivate: [anonymousOnlyGuard],
    loadComponent: () =>
      import('./auth/pages/login-page.component').then((module) => module.LoginPage),
  },
  {
    path: '',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('../../layout/admin-layout/admin-layout.component').then(
        (module) => module.AdminLayoutComponent,
      ),
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Resumen · Panel',
        loadComponent: () =>
          import('./dashboard/pages/dashboard-page.component').then(
            (module) => module.DashboardPage,
          ),
      },
      {
        path: 'productos',
        title: 'Productos · Panel',
        loadComponent: () =>
          import('./products/pages/products-page.component').then((module) => module.ProductsPage),
      },
      {
        path: 'precios',
        loadChildren: () =>
          import('./pricing/pricing.routes').then((module) => module.pricingRoutes),
      },
      {
        path: 'alertas',
        title: 'Alertas · Panel',
        loadComponent: () =>
          import('./alerts/pages/alerts-page.component').then((module) => module.AlertsPage),
      },
      {
        path: 'actualizaciones',
        title: 'Actualizaciones · Panel',
        loadComponent: () =>
          import('./sync/pages/sync-page.component').then((module) => module.SyncPage),
      },
      {
        path: 'actualizaciones/:runId',
        title: 'Detalle de la actualización · Panel',
        loadComponent: () =>
          import('./sync/pages/sync-run-page.component').then((module) => module.SyncRunPage),
      },
      { path: 'sync', redirectTo: 'actualizaciones', pathMatch: 'full' },
      { path: 'sync/:runId', redirectTo: 'actualizaciones/:runId' },
      {
        path: 'ajustes',
        title: 'Ajustes · Panel',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () =>
          import('./settings/pages/settings-page.component').then((module) => module.SettingsPage),
      },
    ],
  },
];
