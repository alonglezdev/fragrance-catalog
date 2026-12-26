import { render, screen } from '@testing-library/angular';
import { SectionHeaderComponent } from './section-header.component';

describe('SectionHeaderComponent', () => {
  it('names its section with the title and the count', async () => {
    await render(
      `<section aria-labelledby="excepciones">
        <app-section-header title="Excepciones" headingId="excepciones" [count]="3" note="activas">
          <button type="button">Nueva</button>
        </app-section-header>
      </section>`,
      { imports: [SectionHeaderComponent] },
    );

    expect(screen.getByRole('region', { name: 'Excepciones (3)' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Excepciones (3)', level: 2 })).toBeTruthy();
    expect(screen.getByText('activas')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Nueva' })).toBeTruthy();
  });

  it('leaves out the count when there is none', async () => {
    await render(SectionHeaderComponent, {
      inputs: { title: 'Historial', headingId: 'historial' },
    });

    expect(screen.getByRole('heading', { name: 'Historial' })).toBeTruthy();
  });
});
