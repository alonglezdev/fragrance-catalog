import { Routes } from '@angular/router';
import { devRoutes } from './dev/dev.routes';

/** Public catalog routes render on the server; the admin panel is lazy loaded and client only. */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/catalog/pages/home-page.component').then((module) => module.HomePage),
  },
  {
    path: 'admin',
    loadChildren: () =>
      import('./features/admin/admin.routes').then((module) => module.adminRoutes),
  },
  ...devRoutes,
];
