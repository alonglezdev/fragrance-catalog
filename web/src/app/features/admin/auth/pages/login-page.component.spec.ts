import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { render, screen, fireEvent } from '@testing-library/angular';
import { of } from 'rxjs';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { waitForRequest } from '../../../../../testing/wait-for-request';
import { LoginPage } from './login-page.component';

describe('LoginPage', () => {
  const navigateByUrl = vi.fn(() => Promise.resolve(true));

  const renderPage = async (returnUrl: string | null = null) => {
    navigateByUrl.mockClear();
    const queryParamMap = convertToParamMap(returnUrl ? { returnUrl } : {});
    await render(LoginPage, {
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { queryParamMap: of(queryParamMap) } },
        { provide: Router, useValue: { navigateByUrl } },
      ],
    });
    return TestBed.inject(HttpTestingController);
  };

  const fillIn = (email: string, password: string): void => {
    fireEvent.input(screen.getByLabelText(/Correo/), { target: { value: email } });
    fireEvent.input(screen.getByLabelText(/Contraseña/), { target: { value: password } });
  };

  const submit = (): void => {
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
  };

  const settle = async (): Promise<void> => {
    for (let round = 0; round < 5; round++) {
      await Promise.resolve();
    }
    TestBed.tick();
  };

  it('asks for the email and password before calling the API', async () => {
    const backend = await renderPage();

    submit();
    await settle();

    expect(await screen.findByText('Escribe tu correo.')).toBeTruthy();
    expect(screen.getByText('Escribe tu contraseña.')).toBeTruthy();
    backend.expectNone('/api/auth/login');
  });

  it('rejects an email that is not valid', async () => {
    await renderPage();
    fillIn('dueña', 'secreta');

    submit();
    await settle();

    expect(await screen.findByText('Ese correo no parece válido.')).toBeTruthy();
  });

  it('sends "Recordarme" and returns to the page the administrator wanted', async () => {
    const backend = await renderPage('/admin/precios');
    fillIn('owner@example.com', 'secreta');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Recordarme' }));

    submit();
    const login = await waitForRequest(backend, '/api/auth/login');
    expect(login.request.body).toEqual({
      email: 'owner@example.com',
      password: 'secreta',
      rememberMe: true,
    });
    login.flush(null, { status: 204, statusText: 'No Content' });
    (await waitForRequest(backend, '/api/auth/me')).flush({ email: 'owner@example.com' });
    await settle();

    expect(navigateByUrl).toHaveBeenCalledWith('/admin/precios');
  });

  it('explains wrong credentials', async () => {
    const backend = await renderPage();
    fillIn('owner@example.com', 'equivocada');

    submit();
    (await waitForRequest(backend, '/api/auth/login')).flush(
      { status: 401, errors: [{ code: 'InvalidCredentials', value: null, position: null }] },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect((await screen.findByRole('alert')).textContent).toContain(
      'El correo o la contraseña no son correctos.',
    );
    expect(navigateByUrl).not.toHaveBeenCalled();
  });

  it('explains too many attempts', async () => {
    const backend = await renderPage();
    fillIn('owner@example.com', 'equivocada');

    submit();
    (await waitForRequest(backend, '/api/auth/login')).flush(
      { status: 429, errors: [{ code: 'TooManyLoginAttempts', value: null, position: null }] },
      { status: 429, statusText: 'Too Many Requests' },
    );

    expect((await screen.findByRole('alert')).textContent).toContain('Demasiados intentos.');
  });
});
