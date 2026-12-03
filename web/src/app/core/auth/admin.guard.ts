import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { adminHomePath, loginPath, returnUrlParam } from './admin-routes';
import { SessionService } from './session.service';

/** Lets an administrator into the panel; anyone else goes to the sign-in page, keeping where they wanted to go. */
export const adminGuard: CanActivateFn = async (_route, state) => {
  const router = inject(Router);
  const hasSession = await inject(SessionService).ensureSession();
  return hasSession
    ? true
    : router.createUrlTree([loginPath], { queryParams: { [returnUrlParam]: state.url } });
};

/** Sends an administrator who is already signed in from the sign-in page to the panel. */
export const anonymousOnlyGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const hasSession = await inject(SessionService).ensureSession();
  return hasSession ? router.createUrlTree([adminHomePath]) : true;
};
