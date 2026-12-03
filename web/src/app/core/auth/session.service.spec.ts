import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CurrentAdmin } from '../api/api-models';
import { apiErrorInterceptor } from '../http/api-error.interceptor';
import { SessionService } from './session.service';

describe('SessionService', () => {
  const loadSession = async (admin: CurrentAdmin): Promise<SessionService> => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const session = TestBed.inject(SessionService);
    const check = session.ensureSession();
    TestBed.inject(HttpTestingController).expectOne('/api/auth/me').flush(admin);
    await check;
    return session;
  };

  it('knows the name and the email of the signed-in administrator', async () => {
    const session = await loadSession({ email: 'ana@example.com', name: 'Ana' });

    expect(session.name()).toBe('Ana');
    expect(session.email()).toBe('ana@example.com');
  });

  it('has no name when the account has none', async () => {
    const session = await loadSession({ email: 'ana@example.com', name: null });

    expect(session.name()).toBeNull();
    expect(session.email()).toBe('ana@example.com');
  });
});
