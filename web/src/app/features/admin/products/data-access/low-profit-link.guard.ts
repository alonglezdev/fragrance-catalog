import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { productListParamNames, productsWithLowProfitValue } from './product-filters';

const oldLowProfitParam = 'ganancia';
const oldLowProfitValue = 'baja';

/**
 * Keeps the links saved before low profit became one of the states of "Mostrar": `ganancia=baja` leads to
 * `mostrar=ganancia-baja` with the rest of the filters untouched.
 */
export const lowProfitLinkGuard: CanActivateFn = (route) => {
  const { [oldLowProfitParam]: value, ...queryParams } = route.queryParams;
  if (value !== oldLowProfitValue) {
    return true;
  }
  return inject(Router).createUrlTree(['/admin/productos'], {
    queryParams: { ...queryParams, [productListParamNames.state]: productsWithLowProfitValue },
  });
};
