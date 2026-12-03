import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiProblemError } from '../api/api-models';
import { ApiError } from '../errors/api-error';
import { isApiErrorCode } from '../errors/error-messages';

type UnknownRecord = Readonly<Record<string, unknown>>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null;

const isProblemDetails = (body: unknown): body is UnknownRecord =>
  isRecord(body) && ('title' in body || 'errors' in body || 'status' in body);

const toDetail = (item: unknown): ApiProblemError | null => {
  if (!isRecord(item) || typeof item['code'] !== 'string' || !isApiErrorCode(item['code'])) {
    return null;
  }
  const value = item['value'];
  const position = item['position'];
  return {
    code: item['code'],
    value: typeof value === 'string' ? value : null,
    position: typeof position === 'number' ? position : null,
  };
};

const detailsOf = (problem: UnknownRecord): ApiProblemError[] => {
  const errors = problem['errors'];
  if (!Array.isArray(errors)) {
    return [];
  }
  return errors.map(toDetail).filter((detail): detail is ApiProblemError => detail !== null);
};

const toApiErrorOrKeep = (error: unknown): unknown =>
  error instanceof HttpErrorResponse && isProblemDetails(error.error)
    ? new ApiError(error.status, detailsOf(error.error))
    : error;

/** Turns ProblemDetails responses of the API into an {@link ApiError}; any other failure goes through untouched. */
export const apiErrorInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(catchError((error: unknown) => throwError(() => toApiErrorOrKeep(error))));
