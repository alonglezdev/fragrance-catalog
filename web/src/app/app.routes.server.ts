import { RenderMode, ServerRoute } from '@angular/ssr';

/** Admin pages never render on the server, so the session cookie never reaches the SSR process. */
export const serverRoutes: ServerRoute[] = [
  { path: 'admin', renderMode: RenderMode.Client },
  { path: 'admin/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
