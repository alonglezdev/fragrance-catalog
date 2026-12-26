import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { fireEvent, render, screen, within } from '@testing-library/angular';
import { settle } from '../../../../../testing/settle';
import { waitForRequest } from '../../../../../testing/wait-for-request';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { UnsavedChangesService } from '../../../../core/unsaved-changes/unsaved-changes.service';
import { SettingsPage } from './settings-page.component';

const syncSettings = {
  isDailySyncEnabled: true,
  dailySyncTime: '03:00:00',
  failureThresholdPercent: 20,
  delayBetweenRequestsMs: 1000,
  requestTimeoutSeconds: 30,
};

const storeSettings = {
  storeName: 'Tienda de prueba',
  whatsAppNumber: '523312345678',
  whatsAppMessageTemplate: 'Hola, me interesa el {perfume} ({precio})',
  instagramUrl: 'https://instagram.com/tienda',
  facebookUrl: null,
  businessHours: null,
};

describe('SettingsPage', () => {
  const renderPage = async () => {
    const result = await render(SettingsPage, {
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend.expectOne('/api/admin/settings/sync').flush(syncSettings);
    backend.expectOne('/api/admin/settings/store').flush(storeSettings);
    await result.fixture.whenStable();
    return { ...result, backend };
  };

  it('signs out from the end of the page, where the phone has no sidebar', async () => {
    const { backend } = await renderPage();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    (await waitForRequest(backend, '/api/auth/logout')).flush(null);

    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith('/admin/login'));
  });

  it('shows the allowed range of each sync setting', async () => {
    await renderPage();

    expect(screen.getByText('Entre 1 y 100 %.')).toBeTruthy();
    expect(screen.getByText('Entre 250 y 10,000 ms.')).toBeTruthy();
    expect(screen.getByText('Entre 5 y 120 segundos.')).toBeTruthy();
  });

  it('keeps the advanced sync settings closed until the administrator opens them', async () => {
    const { container } = await renderPage();

    const advanced = container.querySelector('details');

    expect(advanced?.open).toBe(false);
    expect(screen.queryByLabelText('Zona horaria')).toBeNull();
    expect(screen.getByText('Hora de Ciudad de México.')).toBeTruthy();
  });

  it('opens the advanced sync settings when the API rejects one of them', async () => {
    const { backend, fixture, container } = await renderPage();

    fireEvent.click(screen.getByRole('switch', { name: 'Actualizar todos los días' }));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar ajustes de actualización' }));
    const save = await waitForRequest(backend, '/api/admin/settings/sync');
    save.flush(
      {
        status: 400,
        errors: [{ code: 'FailureThresholdPercentOutOfRange', value: '0', position: null }],
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await settle(fixture);

    expect(container.querySelector('details')?.open).toBe(true);
    expect(screen.getByText('El porcentaje de fallas debe estar entre 1 y 100.')).toBeTruthy();
  });

  it('keeps each save button quiet and off until its form changes, then makes only that one the main action', async () => {
    const { fixture } = await renderPage();
    const saveSync = screen.getByRole('button', { name: 'Guardar ajustes de actualización' });
    const saveStore = screen.getByRole('button', { name: 'Guardar datos de la tienda' });

    expect(saveSync.hasAttribute('disabled')).toBe(true);
    expect(saveStore.hasAttribute('disabled')).toBe(true);
    expect(saveSync.className).not.toContain('bg-primary');

    fireEvent.input(screen.getByLabelText('Horario de atención (opcional)'), {
      target: { value: 'Diario' },
    });
    await settle(fixture);

    expect(saveStore.hasAttribute('disabled')).toBe(false);
    expect(saveStore.className).toContain('bg-primary');
    expect(saveSync.className).not.toContain('bg-primary');
  });

  it('previews the WhatsApp message with an example perfume', async () => {
    await renderPage();

    expect(
      screen.getByText(
        'Hola, me interesa el Rasasi Hawas Private Dulce Extrait de Parfum 100ml Unisex ($1,390)',
      ),
    ).toBeTruthy();
  });

  it('marks the fields the API rejects', async () => {
    const { backend, fixture } = await renderPage();

    fireEvent.input(screen.getByLabelText('Horario de atención (opcional)'), {
      target: { value: 'Diario' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar datos de la tienda' }));
    const save = await waitForRequest(backend, '/api/admin/settings/store');
    expect(save.request.method).toBe('PUT');
    save.flush(
      {
        status: 400,
        errors: [
          { code: 'InvalidWhatsAppNumber', value: null, position: null },
          { code: 'UnknownPlaceholder', value: '{color}', position: null },
        ],
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await settle(fixture);

    expect(screen.getByText(/El número de WhatsApp debe tener entre 10 y 15 dígitos/)).toBeTruthy();
    expect(
      screen.getByText(
        'El marcador {color} no existe. Usa {perfume}, {marca}, {tamaño} o {precio}.',
      ),
    ).toBeTruthy();
  });

  it('sends the social links and hours trimmed, and blank ones as null', async () => {
    const { backend } = await renderPage();

    fireEvent.input(screen.getByLabelText('Instagram (opcional)'), { target: { value: '   ' } });
    fireEvent.input(screen.getByLabelText('Facebook (opcional)'), {
      target: { value: ' https://facebook.com/tienda ' },
    });
    fireEvent.input(screen.getByLabelText('Horario de atención (opcional)'), {
      target: { value: 'Lunes a sábado de 10 a 7' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar datos de la tienda' }));
    const save = await waitForRequest(backend, '/api/admin/settings/store');

    expect(save.request.body).toEqual({
      storeName: 'Tienda de prueba',
      whatsAppNumber: '523312345678',
      whatsAppMessageTemplate: 'Hola, me interesa el {perfume} ({precio})',
      instagramUrl: null,
      facebookUrl: 'https://facebook.com/tienda',
      businessHours: 'Lunes a sábado de 10 a 7',
    });
  });

  it('marks the social link and hours fields the API rejects', async () => {
    const { backend, fixture } = await renderPage();

    fireEvent.input(screen.getByLabelText('Horario de atención (opcional)'), {
      target: { value: 'Diario' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar datos de la tienda' }));
    const save = await waitForRequest(backend, '/api/admin/settings/store');
    save.flush(
      {
        status: 400,
        errors: [
          { code: 'InvalidInstagramUrl', value: 'http://x', position: null },
          { code: 'InvalidFacebookUrl', value: 'http://y', position: null },
          { code: 'BusinessHoursTooLong', value: '81', position: null },
        ],
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await settle(fixture);

    expect(screen.getByLabelText('Instagram (opcional)').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByLabelText('Facebook (opcional)').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('El horario puede tener hasta 80 caracteres.')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('sends the sync time in whole minutes and shows errors that belong to no field above the form', async () => {
    const { backend, fixture } = await renderPage();

    fireEvent.click(screen.getByRole('switch', { name: 'Actualizar todos los días' }));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar ajustes de actualización' }));
    const save = await waitForRequest(backend, '/api/admin/settings/sync');
    expect(save.request.body).toEqual({ ...syncSettings, isDailySyncEnabled: false });
    save.flush({ status: 409, title: 'Conflict' }, { status: 409, statusText: 'Conflict' });
    await settle(fixture);

    const section = screen.getByRole('region', { name: 'Actualizaciones' });
    expect(within(section).getByRole('alert').textContent).toContain(
      'Alguien más cambió esto. Recarga la página.',
    );
  });

  it('has no unsaved changes until a field is edited, and none again once it is saved', async () => {
    const { backend, fixture } = await renderPage();
    const unsavedChanges = TestBed.inject(UnsavedChangesService);
    expect(unsavedChanges.hasUnsavedChanges()).toBe(false);

    fireEvent.input(screen.getByLabelText('Horario de atención (opcional)'), {
      target: { value: 'Lunes a sábado de 10 a 7' },
    });
    await settle(fixture);
    expect(unsavedChanges.hasUnsavedChanges()).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Guardar datos de la tienda' }));
    const save = await waitForRequest(backend, '/api/admin/settings/store');
    save.flush({ ...storeSettings, businessHours: 'Lunes a sábado de 10 a 7' });
    await settle(fixture);

    expect(unsavedChanges.hasUnsavedChanges()).toBe(false);
  });

  it('counts a change to the sync settings as unsaved', async () => {
    const { fixture } = await renderPage();

    fireEvent.click(screen.getByRole('switch', { name: 'Actualizar todos los días' }));
    await settle(fixture);

    expect(TestBed.inject(UnsavedChangesService).hasUnsavedChanges()).toBe(true);
  });
});
