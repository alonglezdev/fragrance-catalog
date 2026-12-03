import { Routes } from '@angular/router';

/** Routes of the admin panel, loaded only when an administrator opens /admin. */
export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./dashboard/pages/dashboard-page.component').then((module) => module.DashboardPage),
  },
];
