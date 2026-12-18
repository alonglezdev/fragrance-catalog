import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { settle } from '../../../testing/settle';
import { setTabVisibility } from '../../../testing/sync';
import { PendingAlertsApi } from '../../core/pending-alerts/pending-alerts.api';
import { SessionService } from '../../core/auth/session.service';
import { focusedRouteData } from '../../core/navigation/focused-route';
import { unsavedChangesGuard } from '../../core/unsaved-changes/unsaved-changes.guard';
import { UnsavedChangesService } from '../../core/unsaved-changes/unsaved-changes.service';
import { AdminLayoutComponent } from './admin-layout.component';

@Component({
  selector: 'app-test-page',
  template: 'pagina',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestPage {}

const isFormDirty = signal(false);

@Component({
  selector: 'app-test-form-page',
  template: 'formulario',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestFormPage {
  constructor() {
    inject(UnsavedChangesService).track(isFormDirty, inject(DestroyRef));
  }
}

const sessionStub = {
  name: signal('Ana'),
  email: signal('ana@example.com'),
  logout: vi.fn(() => Promise.resolve()),
};

const pendingAlertsStub = { count: vi.fn(() => Promise.resolve({ pendingCount: 0 })) };

describe('AdminLayoutComponent', () => {
  beforeEach(() => {
    isFormDirty.set(false);
    sessionStub.logout.mockClear();
    pendingAlertsStub.count.mockReset();
    pendingAlertsStub.count.mockResolvedValue({ pendingCount: 0 });
  });

  const renderLayout = async (url: string) => {
    const { fixture } = await render(AdminLayoutComponent, {
      routes: [
        { path: 'admin/precios', component: TestPage },
        { path: 'admin/precios/ganancia-general', component: TestPage, data: focusedRouteData },
        {
          path: 'admin/ajustes',
          component: TestFormPage,
          canDeactivate: [unsavedChangesGuard],
        },
        { path: 'admin/login', component: TestPage },
      ],
      providers: [
        { provide: SessionService, useValue: sessionStub },
        { provide: PendingAlertsApi, useValue: pendingAlertsStub },
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    await settle(fixture);
    return fixture;
  };

  const showQuestion = async (fixture: ComponentFixture<unknown>) => {
    await new Promise((resolve) => setTimeout(resolve));
    fixture.detectChanges();
  };

  const sectionBars = () => screen.queryAllByRole('navigation', { name: 'Secciones del panel' });

  it('shows the section bar of the phone and the side bar on a section page', async () => {
    await renderLayout('/admin/precios');

    expect(sectionBars()).toHaveLength(2);
  });

  it('hides the section bar of the phone on an editing page, keeping the side bar', async () => {
    await renderLayout('/admin/precios/ganancia-general');

    expect(sectionBars()).toHaveLength(1);
  });

  it('shows the section bar again when leaving the editing page', async () => {
    const fixture = await renderLayout('/admin/precios/ganancia-general');

    await TestBed.inject(Router).navigateByUrl('/admin/precios');
    await settle(fixture);

    expect(sectionBars()).toHaveLength(2);
  });

  it('hides sign out on an editing page and shows it on a section page', async () => {
    const fixture = await renderLayout('/admin/precios/ganancia-general');

    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).toBeNull();

    await TestBed.inject(Router).navigateByUrl('/admin/precios');
    await settle(fixture);

    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeTruthy();
  });

  it('leaves a form without asking when nothing changed', async () => {
    const fixture = await renderLayout('/admin/ajustes');

    const hasLeft = await TestBed.inject(Router).navigateByUrl('/admin/precios');
    await settle(fixture);

    expect(hasLeft).toBe(true);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('keeps the form on screen when the administrator chooses to keep editing', async () => {
    const fixture = await renderLayout('/admin/ajustes');
    isFormDirty.set(true);

    const navigation = TestBed.inject(Router).navigateByUrl('/admin/precios');
    await showQuestion(fixture);
    expect(screen.getByRole('dialog', { name: '¿Descartar los cambios?' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }));
    await settle(fixture);

    expect(await navigation).toBe(false);
    expect(screen.getByText('formulario')).toBeTruthy();
  });

  it('leaves the form when the administrator chooses to discard the changes', async () => {
    const fixture = await renderLayout('/admin/ajustes');
    isFormDirty.set(true);

    const navigation = TestBed.inject(Router).navigateByUrl('/admin/precios');
    await showQuestion(fixture);
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    await settle(fixture);

    expect(await navigation).toBe(true);
    expect(screen.queryByText('formulario')).toBeNull();
  });

  it('asks before signing out with unsaved changes and stays signed in to keep editing', async () => {
    const fixture = await renderLayout('/admin/ajustes');
    isFormDirty.set(true);

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await showQuestion(fixture);
    fireEvent.click(screen.getByRole('button', { name: 'Seguir editando' }));
    await settle(fixture);

    expect(sessionStub.logout).not.toHaveBeenCalled();
    expect(screen.getByText('formulario')).toBeTruthy();
  });

  it('signs out after discarding the unsaved changes', async () => {
    const fixture = await renderLayout('/admin/ajustes');
    isFormDirty.set(true);

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await showQuestion(fixture);
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    await settle(fixture);

    expect(sessionStub.logout).toHaveBeenCalledOnce();
    expect(screen.queryByText('formulario')).toBeNull();
  });

  it('counts the alerts still to review next to Alertas in both bars', async () => {
    pendingAlertsStub.count.mockResolvedValue({ pendingCount: 3 });

    await renderLayout('/admin/precios');

    expect(screen.getAllByRole('link', { name: 'Alertas, 3 sin revisar' })).toHaveLength(2);
    expect(screen.getAllByText('3')).toHaveLength(2);
  });

  it('shows 99+ past ninety-nine and nothing at zero', async () => {
    pendingAlertsStub.count.mockResolvedValue({ pendingCount: 120 });
    const fixture = await renderLayout('/admin/precios');

    expect(screen.getAllByText('99+')).toHaveLength(2);

    pendingAlertsStub.count.mockResolvedValue({ pendingCount: 0 });
    setTabVisibility('visible');
    await settle(fixture);

    expect(screen.queryByText('99+')).toBeNull();
    expect(screen.queryAllByRole('link', { name: /sin revisar/ })).toHaveLength(0);
  });

  it('reads the count again when the tab comes back into view', async () => {
    const fixture = await renderLayout('/admin/precios');
    pendingAlertsStub.count.mockResolvedValue({ pendingCount: 2 });

    setTabVisibility('hidden');
    await settle(fixture);
    expect(screen.queryAllByRole('link', { name: 'Alertas, 2 sin revisar' })).toHaveLength(0);
    setTabVisibility('visible');
    await settle(fixture);

    expect(screen.getAllByRole('link', { name: 'Alertas, 2 sin revisar' })).toHaveLength(2);
  });
});
