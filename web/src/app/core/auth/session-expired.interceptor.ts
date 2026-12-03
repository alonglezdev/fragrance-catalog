import { HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { isUnauthorized } from '../errors/api-error';
import { messageForStatus } from '../errors/error-messages';
import { requestPathOf } from '../http/request-path';
import { ToastService } from '../toast/toast.service';
import { loginPath, returnUrlParam } from './admin-routes';
import { SessionService } from './session.service';

const adminApiPath = '/api/admin/';

const isAdminRequest = (url: string): boolean =>
  requestPathOf(url).pathname.startsWith(adminApiPath);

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
