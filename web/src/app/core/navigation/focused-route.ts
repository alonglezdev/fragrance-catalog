import { ActivatedRouteSnapshot } from '@angular/router';

const focusedRouteKey = 'isFocused';

/**
 * Route data of an editing screen of the panel. Those screens have their own button to go back or close, so the
 * section bar of the phone is hidden there to leave the whole screen to the form.
 */
export const focusedRouteData: Readonly<Record<string, boolean>> = { [focusedRouteKey]: true };

/** Whether the route on screen, starting from the root of the router state, is an editing screen. */
export function isFocusedRoute(root: ActivatedRouteSnapshot): boolean {
  let route: ActivatedRouteSnapshot | null = root;
  while (route) {
    if (route.data[focusedRouteKey] === true) {
      return true;
    }
    route = route.firstChild;
  }
  return false;
}
