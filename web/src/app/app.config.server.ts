import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { API_BASE_URL, serverApiBaseUrl } from './core/config/api-base-url';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    { provide: API_BASE_URL, useFactory: serverApiBaseUrl },
  ],
};

/** Browser providers plus server rendering with the per-route render modes and the server address of the API. */
export const config = mergeApplicationConfig(appConfig, serverConfig);
