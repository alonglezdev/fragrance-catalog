import { registerLocaleData } from '@angular/common';
import localeEsMx from '@angular/common/locales/es-MX';
import { LOCALE_ID, Provider } from '@angular/core';

/** Locale of the whole site: Spanish of Mexico, for dates, numbers and currency. */
export const appLocale = 'es-MX';

/** Registers the Mexican locale data and makes it the default of every Angular pipe. */
export function provideAppLocale(): Provider {
  registerLocaleData(localeEsMx, appLocale);
  return { provide: LOCALE_ID, useValue: appLocale };
}
