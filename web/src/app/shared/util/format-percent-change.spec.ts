import { formatPercentChange } from './format-percent-change';

describe('formatPercentChange', () => {
  it.each([
    [19.27, '+19'],
    [12.5, '+13'],
    [-3, '-3'],
    [0, '0'],
    [-33.6, '-34'],
  ])('writes %s whole and with its sign', (percent, expectedStart) => {
    expect(formatPercentChange(percent).replace(/\s/g, '')).toBe(`${expectedStart}%`);
  });
});
