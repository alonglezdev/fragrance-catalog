const urlResolutionBase = 'http://relative.invalid';

/** Path and query string of a request URL. */
export interface RequestPath {
  /** Path without origin, such as /api/admin/products. */
  readonly pathname: string;
  /** Query string with its leading "?", or empty. */
  readonly search: string;
}

/**
 * Path and query string of a URL, relative or absolute. Relative URLs are resolved against a placeholder origin that
 * never appears in the result, so the same check works for /api/... and for https://site/api/... alike.
 */
export function requestPathOf(url: string): RequestPath {
  const { pathname, search } = new URL(url, urlResolutionBase);
  return { pathname, search };
}
