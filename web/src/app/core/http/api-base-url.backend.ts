import { FetchBackend, HttpBackend, HttpEvent, HttpRequest } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api-base-url';

const apiPathPrefix = '/api/';
const urlResolutionBase = 'http://relative.invalid';

/** Moves a request for /api to the configured API address, whether its URL is relative or already points to this site. */
export function withApiBaseUrl(url: string, baseUrl: string): string {
  if (!baseUrl) {
    return url;
  }
  const parsedUrl = new URL(url, urlResolutionBase);
  if (!parsedUrl.pathname.startsWith(apiPathPrefix)) {
    return url;
  }
  return `${baseUrl}${parsedUrl.pathname}${parsedUrl.search}`;
}

/**
 * Sends requests with the fetch backend after moving /api requests to the API address. It runs after every interceptor,
 * the SSR transfer cache included, so the cache keys stay the same on the server and in the browser.
 */
@Injectable()
export class ApiBaseUrlBackend implements HttpBackend {
  private readonly fetchBackend = inject(FetchBackend);
  private readonly baseUrl = inject(API_BASE_URL);

  handle(request: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    const url = withApiBaseUrl(request.url, this.baseUrl);
    return this.fetchBackend.handle(url === request.url ? request : request.clone({ url }));
  }
}
