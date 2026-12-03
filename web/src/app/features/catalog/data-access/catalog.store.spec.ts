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

  it('clears every filter', () => {
    store.clearFilters();

    expect(Object.values(lastNavigationParams()).every((value) => value === null)).toBe(true);
  });
});
