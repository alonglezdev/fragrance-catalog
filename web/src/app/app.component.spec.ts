import { provideRouter } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { App } from './app.component';

@Component({
  selector: 'app-test-page',
  template: '<p>Página de prueba</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestPage {}

describe('App', () => {
  it('renders the page of the current route', async () => {
    await render(App, { providers: [provideRouter([{ path: '', component: TestPage }])] });

    expect(await screen.findByText('Página de prueba')).toBeTruthy();
  });
});
