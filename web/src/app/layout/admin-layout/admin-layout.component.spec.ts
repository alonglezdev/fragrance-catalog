import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { settle } from '../../../testing/settle';
import { SessionService } from '../../core/auth/session.service';
import { focusedRouteData } from '../../core/navigation/focused-route';
import { AdminLayoutComponent } from './admin-layout.component';

@Component({
  selector: 'app-test-page',
  template: 'pagina',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestPage {}

const sessionStub = {
  name: signal('Ana'),
  email: signal('ana@example.com'),
  logout: () => Promise.resolve(),
};

describe('AdminLayoutComponent', () => {
  const renderLayout = async (url: string) => {
    const { fixture } = await render(AdminLayoutComponent, {
      routes: [
        { path: 'admin/precios', component: TestPage },
        { path: 'admin/precios/ganancia-general', component: TestPage, data: focusedRouteData },
      ],
      providers: [{ provide: SessionService, useValue: sessionStub }],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    await settle(fixture);
    return fixture;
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
});
