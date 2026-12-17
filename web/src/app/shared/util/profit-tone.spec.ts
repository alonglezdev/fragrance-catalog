import { describe, expect, it } from 'vitest';
import { profitTone } from './profit-tone';

describe('profitTone', () => {
  it('treats a negative profit as a loss even if the API flags it as low', () => {
    expect(profitTone(-1225, true)).toBe('loss');
  });

  it('treats a profit under the minimum as low', () => {
    expect(profitTone(87, true)).toBe('low');
  });

  it('treats any other profit as healthy', () => {
    expect(profitTone(240, false)).toBe('healthy');
  });
});
