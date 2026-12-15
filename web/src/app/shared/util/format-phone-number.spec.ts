import { formatPhoneNumber } from './format-phone-number';

describe('formatPhoneNumber', () => {
  it('shows a Mexican number with country code as its ten national digits', () => {
    expect(formatPhoneNumber('523312345678')).toBe('33 1234 5678');
  });

  it('drops the old mobile prefix after the country code', () => {
    expect(formatPhoneNumber('5213312345678')).toBe('33 1234 5678');
  });

  it('groups a number that already has ten digits', () => {
    expect(formatPhoneNumber('5512345678')).toBe('55 1234 5678');
  });

  it('keeps the country code of a number from another country', () => {
    expect(formatPhoneNumber('15551234567')).toBe('+15551234567');
  });

  it('keeps a Mexican number of an unexpected length as it is, with its country code', () => {
    expect(formatPhoneNumber('52331234567')).toBe('+52331234567');
  });
});
