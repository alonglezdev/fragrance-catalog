import { exampleWhatsAppMessage } from './whatsapp-message';

describe('exampleWhatsAppMessage', () => {
  it('replaces every placeholder with the example perfume', () => {
    expect(exampleWhatsAppMessage('{marca}, {tamaño}, {precio}')).toBe('Rasasi, 100ml, $1,390');
    expect(exampleWhatsAppMessage('Quiero {perfume}')).toContain('Quiero Rasasi Hawas');
  });

  it('still reads the English placeholders', () => {
    expect(exampleWhatsAppMessage('{brand}, {size}, {price}')).toBe('Rasasi, 100ml, $1,390');
  });

  it('leaves an unknown placeholder as written', () => {
    expect(exampleWhatsAppMessage('Hola {color}')).toBe('Hola {color}');
  });
});
