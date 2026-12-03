import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { apiErrorInterceptor } from '../http/api-error.interceptor';
import { ToastService } from '../toast/toast.service';
import { sessionExpiredInterceptor } from './session-expired.interceptor';
import { SessionService } from './session.service';

describe('sessionExpiredInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let session: SessionService;
  const navigate = vi.fn(() => Promise.resolve(true));

  beforeEach(() => {
    navigate.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([sessionExpiredInterceptor, apiErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: { navigate, url: '/admin/precios' } },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(SessionService);
  });

  const failWith401 = (url: string, method: 'GET' | 'POST' = 'GET'): void => {
    const request = method === 'GET' ? http.get(url) : http.post(url, {});
    request.subscribe({ error: () => undefined });
    backend
      .expectOne(url)
      .flush({ status: 401, title: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
  };

  it('ends the session and goes to the sign-in page when an admin request answers 401', () => {
    failWith401('/api/admin/pricing');

    expect(session.status()).toBe('anonymous');
    expect(navigate).toHaveBeenCalledWith(['/admin/login'], {
      queryParams: { returnUrl: '/admin/precios' },
    });
    expect(TestBed.inject(ToastService).toasts()[0]?.message).toBe(
      'Tu sesión terminó. Vuelve a entrar.',
    );
  });

  it('leaves a failed sign-in to the sign-in page', () => {
    failWith401('/api/auth/login', 'POST');

    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not redirect twice once the session is known to be gone', () => {
    session.clear();

    failWith401('/api/admin/products');

    expect(navigate).not.toHaveBeenCalled();
  });
});
