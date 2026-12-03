import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../errors/api-error';
import { messageForStatus } from '../errors/error-messages';
import { ToastService } from '../toast/toast.service';
import { loginPath, returnUrlParam } from './admin-routes';
import { SessionService } from './session.service';

const adminApiPath = '/api/admin/';

const isAdminRequest = (url: string): boolean =>
  new URL(url, 'http://relative.invalid').pathname.startsWith(adminApiPath);

const isUnauthorized = (error: unknown): boolean =>
  (error instanceof ApiError || error instanceof HttpErrorResponse) &&
  error.status === HttpStatusCode.Unauthorized;

/** When an admin request answers 401, the session ended: forget it and go to the sign-in page, keeping the current page. */
export const sessionExpiredInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(SessionService);
  const router = inject(Router);
  const toastService = inject(ToastService);
  return next(request).pipe(
    catchError((error: unknown) => {
      if (
        isAdminRequest(request.url) &&
        isUnauthorized(error) &&
        session.status() !== 'anonymous'
      ) {
        session.clear();
        toastService.error(messageForStatus(HttpStatusCode.Unauthorized));
        void router.navigate([loginPath], { queryParams: { [returnUrlParam]: router.url } });
      }
      return throwError(() => error);
    }),
  );
};
