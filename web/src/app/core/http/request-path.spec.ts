import { requestPathOf } from './request-path';

describe('requestPathOf', () => {
  it('reads the path and query of a relative URL', () => {
    expect(requestPathOf('/api/admin/products?q=asad')).toEqual({
      pathname: '/api/admin/products',
      search: '?q=asad',
    });
  });

  it('drops the origin of an absolute URL', () => {
    expect(requestPathOf('https://tienda.example.com/api/catalog/store')).toEqual({
      pathname: '/api/catalog/store',
      search: '',
    });
  });
});
