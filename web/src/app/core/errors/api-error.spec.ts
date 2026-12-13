import { HttpErrorResponse } from '@angular/common/http';
import { ApiError, isConnectionFailure, isServerFailure, isUnauthorized } from './api-error';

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

describe('isConnectionFailure', () => {
  it('recognizes a call that never got an answer', () => {
    expect(isConnectionFailure(new HttpErrorResponse({ status: 0 }))).toBe(true);
  });

  it('does not take a failure of the server for one of the connection', () => {
    expect(isConnectionFailure(new HttpErrorResponse({ status: 503 }))).toBe(false);
    expect(isConnectionFailure(new ApiError(500, []))).toBe(false);
    expect(isConnectionFailure(undefined)).toBe(false);
  });
});

describe('isServerFailure', () => {
  it('recognizes a failure of the server, with or without ProblemDetails', () => {
    expect(isServerFailure(new HttpErrorResponse({ status: 503 }))).toBe(true);
    expect(isServerFailure(new ApiError(500, []))).toBe(true);
  });

  it('does not take a refused request or a lost connection for one', () => {
    expect(isServerFailure(new ApiError(400, []))).toBe(false);
    expect(isServerFailure(new HttpErrorResponse({ status: 0 }))).toBe(false);
  });
});
