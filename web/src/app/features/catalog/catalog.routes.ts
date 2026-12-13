import { Routes } from '@angular/router';

/** Public pages of the catalog; any unknown address ends in the not found page. */
export const catalogRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home-page.component').then((module) => module.HomePage),
  },
  {
    path: 'perfumes',
    loadComponent: () =>
      import('./pages/product-list-page.component').then((module) => module.ProductListPage),
  },
  {
    path: 'perfumes/:slug',
    loadComponent: () =>
      import('./pages/product-detail-page.component').then((module) => module.ProductDetailPage),
  },
  {
    path: 'marcas',
    loadComponent: () =>
      import('./pages/brands-page.component').then((module) => module.BrandsPage),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found-page.component').then((module) => module.NotFoundPage),
  },
];
