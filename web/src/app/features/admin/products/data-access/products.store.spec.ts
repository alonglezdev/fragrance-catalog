import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { adminProduct } from '../../../../../testing/admin-products';
import { waitForRequest } from '../../../../../testing/wait-for-request';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { ToastService } from '../../../../core/toast/toast.service';
import { productsPageSize } from './product-filters';
import { ProductsStore } from './products.store';

describe('ProductsStore', () => {
  let store: ProductsStore;
  let backend: HttpTestingController;
  let toastService: ToastService;

  let router: Router;

  const setUp = async (url = '/') => {
    TestBed.configureTestingModule({
      providers: [
        ProductsStore,
        provideRouter([]),
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    store = TestBed.inject(ProductsStore);
    backend = TestBed.inject(HttpTestingController);
    toastService = TestBed.inject(ToastService);
  };

  const loadProducts = async (count = 3) => {
    TestBed.tick();
    const request = backend.expectOne((candidate) => candidate.url === '/api/admin/products');
    expect(request.request.params.get('IncludeDiscontinued')).toBe('true');
    request.flush(
      Array.from({ length: count }, (_, index) =>
        adminProduct({
          id: `p-${index}`,
          name: `Perfume ${index}`,
          displayName: `Perfume ${index}`,
          sizeMl: null,
          gender: 'Unspecified',
          brandName: index % 2 ? 'Rasasi' : 'Lattafa',
        }),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
  };

  const goTo = async (change: () => void) => {
    change();
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
  };

  const productById = (id: string) => store.filteredProducts().find((product) => product.id === id);

  it('opens already searching when the address carries a search', async () => {
    await setUp('/?q=Perfume%202');
    await loadProducts();

    expect(store.filters().search).toBe('Perfume 2');
    expect(store.filteredProducts().map((product) => product.id)).toEqual(['p-2']);
  });

  it('opens on the filters and the page the address carries', async () => {
    await setUp(
      '/?marca=Rasasi&genero=dama&mostrar=ocultos&ganancia=baja&descontinuados=si&pagina=2',
    );

    expect(store.filters()).toEqual({
      search: '',
      brandName: 'Rasasi',
      gender: 'Women',
      state: 'hidden',
      isLowProfitOnly: true,
      includeDiscontinued: true,
    });
    expect(store.page()).toBe(2);
    expect(store.activeFilterCount()).toBe(5);
  });

  it('writes the page and each filter to the address, back on the first page', async () => {
    await setUp();
    await loadProducts(productsPageSize * 2 + 5);

    await goTo(() => store.goToPage(3));
    expect(router.url).toBe('/?pagina=3');
    expect(store.pageProducts()).toHaveLength(5);

    await goTo(() => store.setBrand('Rasasi'));
    await goTo(() => store.setGender('Men'));
    await goTo(() => store.setState('exception'));
    await goTo(() => store.setLowProfitOnly(true));
    await goTo(() => store.setIncludeDiscontinued(true));

    expect(router.url).toBe(
      '/?marca=Rasasi&genero=caballero&mostrar=con-excepcion&ganancia=baja&descontinuados=si',
    );
    expect(store.page()).toBe(1);
  });

  it('filters while the search is typed and writes it to the address once the typing pauses', async () => {
    vi.useFakeTimers();
    try {
      await setUp('/?pagina=2');
      store.search('Perfume');

      expect(store.filters().search).toBe('Perfume');
      expect(store.page()).toBe(1);
      expect(router.url).toBe('/?pagina=2');

      await vi.advanceTimersByTimeAsync(400);

      expect(router.url).toBe('/?q=Perfume');
    } finally {
      vi.useRealTimers();
    }
  });

  it('paginates on screen and goes back to the first page when a filter changes', async () => {
    await setUp();
    await loadProducts(productsPageSize * 2 + 5);
    await goTo(() => store.goToPage(3));
    expect(store.pageProducts()).toHaveLength(5);

    await goTo(() => store.setBrand('Rasasi'));

    expect(store.page()).toBe(1);
    expect(store.totalCount()).toBe(productsPageSize + 2);
    expect(store.pageProducts().every((product) => product.brandName === 'Rasasi')).toBe(true);
  });

  it('hides a product right away and offers to undo it', async () => {
    await setUp();
    await loadProducts();

    const hiding = store.setHidden(productById('p-1')!, true);

    expect(productById('p-1')?.isHidden).toBe(true);
    expect(store.pendingProductIds().has('p-1')).toBe(true);
    (await waitForRequest(backend, '/api/admin/products/p-1/hide')).flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    await hiding;
    expect(store.pendingProductIds().has('p-1')).toBe(false);
    const toast = toastService.toasts()[0]!;
    expect(toast.message).toBe('Ocultaste Perfume 1 del catálogo.');
    expect(toast.actionLabel).toBe('Deshacer');

    toastService.runAction(toast.id);

    expect(productById('p-1')?.isHidden).toBe(false);
    (await waitForRequest(backend, '/api/admin/products/p-1/show')).flush(null, {
      status: 204,
      statusText: 'No Content',
    });
  });

  it('puts the product back and shows the error when the API fails', async () => {
    await setUp();
    await loadProducts();

    const featuring = store.setFeatured(productById('p-0')!, true);
    expect(productById('p-0')?.isFeatured).toBe(true);
    (await waitForRequest(backend, '/api/admin/products/p-0/feature')).flush(
      { status: 404, errors: [{ code: 'ProductNotFound', value: null, position: null }] },
      { status: 404, statusText: 'Not Found' },
    );
    await featuring;

    expect(productById('p-0')?.isFeatured).toBe(false);
    expect(toastService.toasts()[0]).toMatchObject({
      tone: 'error',
      message: 'No encontramos ese perfume.',
    });
  });

  it('ignores a second change while the first one is still on its way', async () => {
    await setUp();
    await loadProducts();

    const first = store.setHidden(productById('p-0')!, true);
    await store.setHidden(productById('p-0')!, false);

    expect(productById('p-0')?.isHidden).toBe(true);
    (await waitForRequest(backend, '/api/admin/products/p-0/hide')).flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    await first;
    backend.expectNone('/api/admin/products/p-0/show');
  });
  it('chooses products and every product of the page, and starts over when the page changes', async () => {
    await setUp();
    await loadProducts(productsPageSize + 3);

    store.toggleSelected('p-0');
    store.toggleSelected('p-1');
    store.toggleSelected('p-0');
    expect([...store.selectedIds()]).toEqual(['p-1']);

    store.setPageSelected(true);
    expect(store.selectedCount()).toBe(productsPageSize);
    expect(store.isPageSelected()).toBe(true);

    await goTo(() => store.goToPage(2));

    expect(store.selectedCount()).toBe(0);
  });

  it('forgets the choice when a filter changes', async () => {
    await setUp();
    await loadProducts();
    store.toggleSelected('p-0');

    await goTo(() => store.setLowProfitOnly(true));

    expect(store.selectedCount()).toBe(0);
  });

  it('hides the chosen products in one request and says what changed', async () => {
    await setUp();
    await loadProducts();
    store.toggleSelected('p-0');
    store.toggleSelected('p-2');

    const hiding = store.changeSelectedInBatch('Hide');
    const request = await waitForRequest(backend, '/api/admin/products/batch');
    expect(request.request.body).toEqual({ productIds: ['p-0', 'p-2'], action: 'Hide' });
    expect(store.isBatchRunning()).toBe(true);
    request.flush({ changedCount: 1, unchangedCount: 1 });
    await hiding;

    expect(productById('p-0')?.isHidden).toBe(true);
    expect(productById('p-2')?.isHidden).toBe(true);
    expect(productById('p-1')?.isHidden).toBe(false);
    expect(store.selectedCount()).toBe(0);
    expect(toastService.toasts()[0]?.message).toBe(
      'Ocultaste 1 perfume del catálogo. 1 ya estaba oculto.',
    );
  });

  it('changes nothing and keeps the choice when the batch fails', async () => {
    await setUp();
    await loadProducts();
    store.toggleSelected('p-0');

    const featuring = store.changeSelectedInBatch('Feature');
    const request = await waitForRequest(backend, '/api/admin/products/batch');
    request.flush(
      { errors: [{ code: 'ProductNotFound', value: 'p-0', position: 0 }] },
      { status: 404, statusText: 'Not Found' },
    );
    await featuring;

    expect(productById('p-0')?.isFeatured).toBe(false);
    expect(store.selectedCount()).toBe(1);
    expect(toastService.toasts()[0]?.tone).toBe('error');
  });
  it('clears the search and every filter at once', async () => {
    await setUp('/?q=Perfume&marca=Rasasi&mostrar=ocultos&pagina=2');

    await goTo(() => store.clearFilters());

    expect(router.url).toBe('/');
    expect(store.filters().search).toBe('');
    expect(store.activeFilterCount()).toBe(0);
  });
});
