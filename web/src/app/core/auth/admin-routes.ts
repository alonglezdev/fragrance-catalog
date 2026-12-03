/** Address of the sign-in page of the panel. */
export const loginPath = '/admin/login';

/** Address of the panel home. */
export const adminHomePath = '/admin';

/** Name of the query param that keeps the page to return to after signing in. */
export const returnUrlParam = 'returnUrl';

/**
 * Page to open after signing in. Only addresses inside the panel are accepted, so a crafted link cannot send the
 * administrator to another site or back to the sign-in page.
 */
export function safeReturnUrl(returnUrl: string | null | undefined): string {
  const isInsidePanel =
    typeof returnUrl === 'string' &&
    (returnUrl === adminHomePath ||
      returnUrl.startsWith(`${adminHomePath}/`) ||
      returnUrl.startsWith(`${adminHomePath}?`)) &&
    !returnUrl.startsWith(loginPath);
  return isInsidePanel ? returnUrl : adminHomePath;
}
