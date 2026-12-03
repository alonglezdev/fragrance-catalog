import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { credentialsInterceptor } from './credentials.interceptor';

describe('credentialsInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([credentialsInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it.each(['/api/admin/products', '/api/auth/me', 'https://api.example.com/api/admin/sync'])(
    'sends the session cookie to %s',
    (url) => {
      http.get(url).subscribe();

      expect(backend.expectOne(url).request.withCredentials).toBe(true);
    },
  );

  it.each(['/api/catalog/products', '/api/administrators', 'https://cdn.example.com/photo.jpg'])(
    'does not send the session cookie to %s',
    (url) => {
      http.get(url).subscribe();

      expect(backend.expectOne(url).request.withCredentials).toBe(false);
    },
  );
});
