import { formatPercentChange } from './format-percent-change';

describe('formatPercentChange', () => {
  it.each([
    [12.5, '+12.5'],
    [-3, '-3'],
    [0, '0'],
    [33.333, '+33.33'],
  ])('writes %s with its sign', (percent, expectedStart) => {
    expect(formatPercentChange(percent).replace(/\s/g, '')).toBe(`${expectedStart}%`);
  });
});
