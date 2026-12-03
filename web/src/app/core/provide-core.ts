import { IMAGE_CONFIG, IMAGE_LOADER } from '@angular/common';
import {
  HttpBackend,
  HttpRequest,
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import { EnvironmentProviders, Provider } from '@angular/core';
import { withEventReplay, withHttpTransferCacheOptions } from '@angular/platform-browser';
import { cdnImageLoader } from '../shared/util/cdn-image-loader';
import { sessionExpiredInterceptor } from './auth/session-expired.interceptor';
import { provideAppLocale } from './config/locale';
import { ApiBaseUrlBackend } from './http/api-base-url.backend';
import { apiErrorInterceptor } from './http/api-error.interceptor';
import { credentialsInterceptor } from './http/credentials.interceptor';

const publicApiPath = '/api/catalog/';

/** Widths asked of the photo CDN for each srcset; the originals are 1280 px wide, so nothing larger is requested. */
export const productPhotoWidths = [320, 480, 640, 800, 960, 1280];

/** Only public catalog responses travel from the server render to the browser; admin data never does. */
export const isTransferableRequest = (request: HttpRequest<unknown>): boolean =>
  request.url.startsWith(publicApiPath);

/** Hydration features of the app: event replay and the transfer cache limited to the public catalog. */
export const hydrationFeatures = [
  withEventReplay(),
  withHttpTransferCacheOptions({
    filter: isTransferableRequest,
    includeRequestsWithAuthHeaders: false,
  }),
] as const;

/** HTTP client, interceptors, locale and image loader shared by the browser and the server renderer. */
export function provideCore(): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(
      withFetch(),
      withInterceptors([sessionExpiredInterceptor, apiErrorInterceptor, credentialsInterceptor]),
    ),
    { provide: HttpBackend, useClass: ApiBaseUrlBackend },
    provideAppLocale(),
    { provide: IMAGE_LOADER, useValue: cdnImageLoader },
    { provide: IMAGE_CONFIG, useValue: { breakpoints: productPhotoWidths } },
  ];
}
