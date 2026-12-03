import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { ApiProblemError } from '../api/api-models';

/** A ProblemDetails response of the API, reduced to its status and the list of problems it carries. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly errors: readonly ApiProblemError[],
  ) {
    super(
      `API responded ${status}: ${errors.map((error) => error.code).join(', ') || 'no error codes'}`,
    );
    this.name = 'ApiError';
  }
}

/** Whether a failed call was refused because there is no admin session, whether or not the API sent a ProblemDetails. */
export function isUnauthorized(error: unknown): boolean {
  return (
    (error instanceof ApiError || error instanceof HttpErrorResponse) &&
    error.status === HttpStatusCode.Unauthorized
  );
}
