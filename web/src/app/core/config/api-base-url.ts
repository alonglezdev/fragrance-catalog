import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

/**
 * Address the API is reached at, prepended to every request that starts with /api.
 * Empty in the browser, which talks to the same site; the SSR process sets its own, possibly internal, address.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => environment.apiBaseUrl,
});

/** Address of the API for the server renderer: the API_BASE_URL variable of the process, or the one of the environment. */
export function serverApiBaseUrl(): string {
  return process.env['API_BASE_URL'] ?? environment.serverApiBaseUrl;
}
