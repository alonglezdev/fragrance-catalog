import { safeReturnUrl } from './admin-routes';

describe('safeReturnUrl', () => {
  it.each(['/admin', '/admin/precios', '/admin/productos?marca=lattafa', '/admin?tab=1'])(
    'keeps %s',
    (url) => {
      expect(safeReturnUrl(url)).toBe(url);
    },
  );

  it.each([
    null,
    undefined,
    '',
    'https://example.com',
    '//example.com/admin',
    '/perfumes',
    '/administrador',
    '/admin/login',
  ])('replaces %s with the panel home', (url) => {
    expect(safeReturnUrl(url)).toBe('/admin');
  });
});
