import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';

/** One problem reported by the API, with the offending value and, for lists, the zero-based row it belongs to. */
export interface ApiErrorDetail {
  /** Stable name of the problem, such as RangesHaveGap. */
  readonly code: string;
  /** Value that caused the problem, when there is one. */
  readonly value: string | null;
  /** Zero-based row of a submitted list, or null when the problem is about the whole request. */
  readonly position: number | null;
}

/** A ProblemDetails response of the API, reduced to its status and the list of problems it carries. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly errors: readonly ApiErrorDetail[],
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
