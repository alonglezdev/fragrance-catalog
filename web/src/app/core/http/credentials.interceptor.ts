import { HttpInterceptorFn } from '@angular/common/http';

const sessionPaths = ['/api/admin/', '/api/auth/'];

const needsSessionCookie = (url: string): boolean =>
  sessionPaths.some((path) => new URL(url, 'http://placeholder').pathname.startsWith(path));

/** Sends the admin session cookie with the admin and authentication endpoints, and only with them. */
export const credentialsInterceptor: HttpInterceptorFn = (request, next) =>
  needsSessionCookie(request.url) ? next(request.clone({ withCredentials: true })) : next(request);
