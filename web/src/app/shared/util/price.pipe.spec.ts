import { formatPrice } from './format-price';
import { PricePipe } from './price.pipe';

describe('formatPrice', () => {
  it.each([
    [1390, '$1,390'],
    [1197.9, '$1,197.90'],
    [1197.95, '$1,197.95'],
    [0, '$0'],
    [0.5, '$0.50'],
    [1197.999, '$1,198'],
    [1390.004, '$1,390'],
    [-50, '-$50'],
    [1234567, '$1,234,567'],
  ])('formats %d as %s', (amount, expected) => {
    expect(formatPrice(amount)).toBe(expected);
  });
});

describe('PricePipe', () => {
  const pipe = new PricePipe();

  it('formats a price', () => {
    expect(pipe.transform(2949)).toBe('$2,949');
  });

  it('shows nothing when there is no amount', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
