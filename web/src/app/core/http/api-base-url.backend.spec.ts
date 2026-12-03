import { FetchBackend, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { API_BASE_URL } from '../config/api-base-url';
import { ApiBaseUrlBackend, withApiBaseUrl } from './api-base-url.backend';

describe('withApiBaseUrl', () => {
  it('keeps the URL when there is no base address', () => {
    expect(withApiBaseUrl('/api/catalog/store', '')).toBe('/api/catalog/store');
  });

  it('prefixes a relative API URL with the base address and keeps its query', () => {
    expect(withApiBaseUrl('/api/catalog/products?page=2', 'http://api:8080')).toBe(
      'http://api:8080/api/catalog/products?page=2',
    );
  });

  it('moves an API URL that already points to this site', () => {
    expect(withApiBaseUrl('http://localhost:4000/api/catalog/store', 'http://api:8080')).toBe(
      'http://api:8080/api/catalog/store',
    );
  });

  it('leaves URLs outside the API alone', () => {
    expect(withApiBaseUrl('https://cdn.example.com/photo.jpg', 'http://api:8080')).toBe(
      'https://cdn.example.com/photo.jpg',
    );
  });
});

describe('ApiBaseUrlBackend', () => {
  it('sends the request to the fetch backend with the API address', async () => {
    const handle = vi.fn((request: HttpRequest<unknown>) =>
      of(new HttpResponse({ url: request.url, status: 200 })),
    );
    TestBed.configureTestingModule({
      providers: [
        ApiBaseUrlBackend,
        { provide: FetchBackend, useValue: { handle } },
        { provide: API_BASE_URL, useValue: 'http://api:8080' },
      ],
    });

    await firstValueFrom(
      TestBed.inject(ApiBaseUrlBackend).handle(new HttpRequest('GET', '/api/catalog/store')),
    );

    expect(handle.mock.calls[0]?.[0].url).toBe('http://api:8080/api/catalog/store');
  });
});
