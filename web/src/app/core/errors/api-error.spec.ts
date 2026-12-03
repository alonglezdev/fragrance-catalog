import { HttpErrorResponse } from '@angular/common/http';
import { ApiError, isUnauthorized } from './api-error';

describe('isUnauthorized', () => {
  it('recognizes a 401 with or without ProblemDetails', () => {
    expect(isUnauthorized(new ApiError(401, []))).toBe(true);
    expect(isUnauthorized(new HttpErrorResponse({ status: 401 }))).toBe(true);
  });

  it('ignores other statuses and errors that are not HTTP errors', () => {
    expect(isUnauthorized(new ApiError(403, []))).toBe(false);
    expect(isUnauthorized(new HttpErrorResponse({ status: 500 }))).toBe(false);
    expect(isUnauthorized(new Error('boom'))).toBe(false);
  });
});
