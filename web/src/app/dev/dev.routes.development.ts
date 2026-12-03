import { Routes } from '@angular/router';

/** Development-only pages, such as the gallery of the design system at /dev/ui. */
export const devRoutes: Routes = [
  {
    path: 'dev/ui',
    title: 'Sistema de diseño',
    loadComponent: () =>
      import('./ui-gallery-page.component').then((module) => module.UiGalleryPage),
  },
];
