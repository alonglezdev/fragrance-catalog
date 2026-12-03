import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { waitForRequest } from '../../../testing/wait-for-request';
import { apiErrorInterceptor } from '../http/api-error.interceptor';
import { adminGuard, anonymousOnlyGuard } from './admin.guard';
import { SessionService } from './session.service';

@Component({
  selector: 'app-test-page',
  template: 'página',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestPage {}

describe('admin guards', () => {
  let backend: HttpTestingController;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([
          { path: 'admin/login', component: TestPage, canActivate: [anonymousOnlyGuard] },
          { path: 'admin', component: TestPage, canActivate: [adminGuard] },
          { path: 'admin/precios', component: TestPage, canActivate: [adminGuard] },
        ]),
      ],
    });
    backend = TestBed.inject(HttpTestingController);
    harness = await RouterTestingHarness.create();
  });

  const answerCurrentAdmin = async (status: 200 | 401): Promise<void> => {
    const request = await waitForRequest(backend, '/api/auth/me');
    if (status === 200) {
      request.flush({ email: 'dueña@example.com', name: null });
    } else {
      request.flush(
        { status: 401, title: 'Unauthorized' },
        { status: 401, statusText: 'Unauthorized' },
      );
    }
  };

  it('sends a visitor without session to the sign-in page, keeping where they wanted to go', async () => {
    const navigation = harness.navigateByUrl('/admin/precios');
    await answerCurrentAdmin(401);
    await navigation;

    expect(TestBed.inject(Router).url).toBe('/admin/login?returnUrl=%2Fadmin%2Fprecios');
  });

  it('lets an administrator in after a reload by asking the API who is signed in', async () => {
    const navigation = harness.navigateByUrl('/admin/precios');
    await answerCurrentAdmin(200);
    await navigation;

    expect(TestBed.inject(Router).url).toBe('/admin/precios');
    expect(TestBed.inject(SessionService).email()).toBe('dueña@example.com');
  });

  it('asks the API only once per visit', async () => {
    const firstNavigation = harness.navigateByUrl('/admin');
    await answerCurrentAdmin(200);
    await firstNavigation;

    await harness.navigateByUrl('/admin/precios');

    backend.expectNone('/api/auth/me');
    expect(TestBed.inject(Router).url).toBe('/admin/precios');
  });

  it('sends a signed-in administrator from the sign-in page to the panel', async () => {
    const navigation = harness.navigateByUrl('/admin/login');
    await answerCurrentAdmin(200);
    await navigation;

    expect(TestBed.inject(Router).url).toBe('/admin');
  });
});
