import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from './api-error';
import {
  errorMessagesOf,
  firstErrorMessage,
  isApiErrorCode,
  messageForCode,
  messageForStatus,
} from './error-messages';

const genericMessage = messageForCode('SomethingNew');

describe('error messages', () => {
  it('knows the codes of the API and nothing else', () => {
    expect(isApiErrorCode('RangesHaveGap')).toBe(true);
    expect(isApiErrorCode('TooManyLoginAttempts')).toBe(true);
    expect(isApiErrorCode('SomethingNew')).toBe(false);
    expect(isApiErrorCode('toString')).toBe(false);
  });

  it('gives the generic message to an unknown code', () => {
    expect(genericMessage).toBe('Algo salió mal. Inténtalo de nuevo.');
  });

  it('names the unknown placeholder in its message', () => {
    expect(messageForCode('UnknownPlaceholder', '{color}')).toContain('{color}');
  });

  it('keeps the row of each error and translates it', () => {
    const error = new ApiError(400, [
      { code: 'RangesHaveGap', value: null, position: null },
      { code: 'NegativeAmount', value: '-5', position: 2 },
    ]);

    expect(errorMessagesOf(error)).toEqual([
      { code: 'RangesHaveGap', message: messageForCode('RangesHaveGap'), position: null },
      { code: 'NegativeAmount', message: 'El monto no puede ser negativo.', position: 2 },
    ]);
  });

  it('uses the status when the API sent no error codes', () => {
    expect(errorMessagesOf(new ApiError(404, []))).toEqual([
      { code: null, message: 'No encontramos lo que buscas.', position: null },
    ]);
  });

  it('shows only the first message where there is room for one line', () => {
    const error = new ApiError(400, [
      { code: 'NegativeAmount', value: '-5', position: null },
      { code: 'RangesHaveGap', value: null, position: null },
    ]);

    expect(firstErrorMessage(error)).toBe('El monto no puede ser negativo.');
    expect(firstErrorMessage(new Error('boom'))).toBe(genericMessage);
  });

  it('explains a failed connection', () => {
    const offline = new HttpErrorResponse({ status: 0 });

    expect(errorMessagesOf(offline)[0]?.message).toBe(messageForStatus(0));
    expect(messageForStatus(0)).toContain('conexión');
  });

  it('gives the generic message to a status without its own text and to anything that is not an HTTP error', () => {
    expect(messageForStatus(503)).toBe(genericMessage);
    expect(errorMessagesOf(new Error('boom'))).toEqual([
      { code: null, message: genericMessage, position: null },
    ]);
  });
});
