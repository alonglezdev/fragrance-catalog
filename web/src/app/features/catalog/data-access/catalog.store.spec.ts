import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Params, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { CatalogStore, typingDebounceMs } from './catalog.store';

describe('CatalogStore', () => {
  let queryParams: BehaviorSubject<Params>;
  let navigate: ReturnType<typeof vi.fn>;
  let store: CatalogStore;
  let backend: HttpTestingController;

  const lastNavigationParams = (): Params =>
    (navigate.mock.lastCall?.[1] as { queryParams: Params }).queryParams;

  beforeEach(() => {
    queryParams = new BehaviorSubject<Params>({ marca: 'lattafa', pagina: '3' });
    navigate = vi.fn(() => Promise.resolve(true));
    const route = {
      queryParams,
      snapshot: { queryParams: queryParams.value, paramMap: convertToParamMap({}) },
    };
    TestBed.configureTestingModule({
      providers: [
        CatalogStore,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: route },
        { provide: Router, useValue: { navigate } },
      ],
    });
    store = TestBed.inject(CatalogStore);
    backend = TestBed.inject(HttpTestingController);
  });

  it('reads the filters from the address bar and asks the API for that page', () => {
    TestBed.tick();

    const request = backend.expectOne((candidate) => candidate.url === '/api/catalog/products');

    expect(store.filters()).toMatchObject({ brandSlug: 'lattafa', page: 3 });
    expect(request.request.params.get('BrandSlug')).toBe('lattafa');
    expect(request.request.params.get('Page')).toBe('3');
  });

  it('goes back to page 1 when a filter changes', () => {
    store.setGender('Women');

    expect(lastNavigationParams()).toMatchObject({
      marca: 'lattafa',
      genero: 'dama',
      pagina: null,
    });
  });

  it('keeps the filters when only the page changes', () => {
    store.goToPage(4);

    expect(lastNavigationParams()).toMatchObject({ marca: 'lattafa', pagina: 4 });
  });

  it('searches only after the customer stops typing', () => {
    vi.useFakeTimers();
    try {
      store.search('kh');
      store.search('kham');
      store.search('khamrah ');
      expect(navigate).not.toHaveBeenCalled();

      vi.advanceTimersByTime(typingDebounceMs);

      expect(navigate).toHaveBeenCalledOnce();
      expect(lastNavigationParams()).toMatchObject({ q: 'khamrah', pagina: null });
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps both the search and the prices typed one right after the other', () => {
    vi.useFakeTimers();
    try {
      store.search('khamrah');
      store.setPriceRange({ minPrice: 500 });
      store.setPriceRange({ maxPrice: 900 });

      vi.advanceTimersByTime(typingDebounceMs);

      expect(lastNavigationParams()).toMatchObject({
        q: 'khamrah',
        'precio-min': 500,
        'precio-max': 900,
      });
    } finally {
      vi.useRealTimers();
    }
  });

  const afterTyping = (type: () => void) => {
    vi.useFakeTimers();
    try {
      type();
      vi.advanceTimersByTime(typingDebounceMs);
    } finally {
      vi.useRealTimers();
    }
  };

  it('keeps the search and the order when the customer clears the filters', () => {
    queryParams.next({ q: 'oud', marca: 'lattafa', orden: 'precio-asc', pagina: '3' });

    store.clearFilters();

    expect(lastNavigationParams()).toMatchObject({
      q: 'oud',
      marca: null,
      orden: 'precio-asc',
      pagina: null,
    });
  });

  it('replaces the address while the customer types a search, so Back skips the pauses', () => {
    afterTyping(() => store.search('khamrah'));

    expect(navigate.mock.lastCall?.[1]).toMatchObject({ replaceUrl: true });
  });

  it('adds an address for every change of filter, order, price or page', () => {
    const changes = [
      () => store.setBrand('rasasi'),
      () => store.setSort('PriceAscending'),
      () => store.goToPage(2),
      () => store.clearFilters(),
      () => afterTyping(() => store.setPriceRange({ minPrice: 500 })),
    ];

    changes.forEach((change) => change());

    expect(navigate).toHaveBeenCalledTimes(changes.length);
    expect(navigate.mock.calls.some(([, extras]) => extras.replaceUrl)).toBe(false);
  });

  it('marks an inverted price range instead of applying it', () => {
    afterTyping(() => {
      store.setPriceRange({ minPrice: 2000 });
      store.setPriceRange({ maxPrice: 500 });
      expect(store.hasPriceRangeError()).toBe(false);
    });

    expect(navigate).not.toHaveBeenCalled();
    expect(store.hasPriceRangeError()).toBe(true);
  });

  it('applies the whole range once the customer corrects it', () => {
    afterTyping(() => store.setPriceRange({ minPrice: 2000, maxPrice: 500 }));
    afterTyping(() => store.setPriceRange({ maxPrice: 2500 }));

    expect(store.hasPriceRangeError()).toBe(false);
    expect(lastNavigationParams()).toMatchObject({ 'precio-min': 2000, 'precio-max': 2500 });
  });

  it('empties the price fields when the customer clears an inverted range', () => {
    afterTyping(() => store.setPriceRange({ minPrice: 2000, maxPrice: 500 }));

    store.clearFilters();

    expect(store.priceRange()).toEqual({ minPrice: null, maxPrice: null });
    expect(store.hasPriceRangeError()).toBe(false);
  });

  it('moves to the last page when the address asks for one that does not exist', async () => {
    TestBed.tick();

    backend
      .expectOne((candidate) => candidate.url === '/api/catalog/products')
      .flush({ items: [], totalCount: 30, page: 3, pageSize: 24, totalPages: 2 });
    await Promise.resolve();
    TestBed.tick();

    expect(lastNavigationParams()).toMatchObject({ marca: 'lattafa', pagina: 2 });
    expect(navigate.mock.lastCall?.[1]).toMatchObject({ replaceUrl: true });
    expect(store.isEmpty()).toBe(false);
  });

  it('clears every filter', () => {
    store.clearFilters();

    expect(Object.values(lastNavigationParams()).every((value) => value === null)).toBe(true);
  });
});
