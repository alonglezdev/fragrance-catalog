import { render, screen } from '@testing-library/angular';
import { BuyBarComponent } from './buy-bar.component';

const whatsAppUrl = 'https://wa.me/523312345678?text=Hola';

const renderBar = (isShown: boolean, compareAtPrice: number | null = null) =>
  render(BuyBarComponent, { inputs: { whatsAppUrl, price: 740, compareAtPrice, isShown } });

describe('BuyBarComponent', () => {
  it('offers the price and "Lo quiero" while it is shown', async () => {
    await renderBar(true);

    const button = screen.getByRole('link', {
      name: /^Lo quiero\s\(abre WhatsApp en otra pestaña\)$/,
    });
    expect(button.getAttribute('href')).toBe(whatsAppUrl);
    expect(button.getAttribute('target')).toBe('_blank');
    expect(screen.getByText('$740')).toBeTruthy();
  });

  it('leaves the keyboard and screen readers while it is hidden', async () => {
    const { container } = await renderBar(false);

    const bar = container.querySelector('div');
    expect(bar?.hasAttribute('inert')).toBe(true);
    expect(bar?.getAttribute('aria-hidden')).toBe('true');
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('shows the price before the offer struck through', async () => {
    await renderBar(true, 900);

    expect(screen.getByText('$900').tagName).toBe('S');
    expect(screen.getByText('Precio anterior')).toBeTruthy();
  });
});
