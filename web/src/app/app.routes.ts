import { Routes } from '@angular/router';
import { devRoutes } from './dev/dev.routes';

/** Admin and development pages first; everything else is the public catalog inside its layout. */
export const routes: Routes = [
  {
    path: 'admin',
    loadChildren: () =>
      import('./features/admin/admin.routes').then((module) => module.adminRoutes),
  },
  ...devRoutes,
  {
    path: '',
    loadComponent: () =>
      import('./layout/public-layout/public-layout.component').then(
        (module) => module.PublicLayoutComponent,
      ),
    loadChildren: () =>
      import('./features/catalog/catalog.routes').then((module) => module.catalogRoutes),
  },
];
