import { Routes } from '@angular/router';
import { adminGuard, anonymousOnlyGuard } from '../../core/auth/admin.guard';

/** Routes of the admin panel: the sign-in page, and the six sections behind the session guard inside the panel shell. */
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
        title: 'Precios · Panel',
        loadComponent: () =>
          import('./pricing/pages/pricing-page.component').then((module) => module.PricingPage),
      },
      {
        path: 'alertas',
        title: 'Alertas · Panel',
        loadComponent: () =>
          import('./alerts/pages/alerts-page.component').then((module) => module.AlertsPage),
      },
      {
        path: 'sync',
        title: 'Sincronización · Panel',
        loadComponent: () =>
          import('./sync/pages/sync-page.component').then((module) => module.SyncPage),
      },
      {
        path: 'sync/:runId',
        title: 'Detalle de sincronización · Panel',
        loadComponent: () =>
          import('./sync/pages/sync-run-page.component').then((module) => module.SyncRunPage),
      },
      {
        path: 'ajustes',
        title: 'Ajustes · Panel',
        loadComponent: () =>
          import('./settings/pages/settings-page.component').then((module) => module.SettingsPage),
      },
    ],
  },
];
