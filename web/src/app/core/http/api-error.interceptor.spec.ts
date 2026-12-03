import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiError } from '../errors/api-error';
import { apiErrorInterceptor } from './api-error.interceptor';

describe('apiErrorInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  const failureOf = (
    url: string,
    body: object | string,
    status: number,
    statusText = 'Error',
  ): unknown => {
    let failure: unknown;
    http.get(url).subscribe({ error: (error: unknown) => (failure = error) });
    backend.expectOne(url).flush(body, { status, statusText });
    return failure;
  };

  it('turns a ProblemDetails response into an ApiError with every error and its row', () => {
    const problem = {
      status: 400,
      title: 'One or more values are not valid.',
      errors: [
        { code: 'RangesHaveGap', value: null, position: null },
        { code: 'NegativeAmount', value: '-5', position: 2 },
      ],
    };

    const failure = failureOf('/api/admin/pricing/ranges', problem, 400);

    expect(failure).toBeInstanceOf(ApiError);
    expect(failure).toMatchObject({
      status: 400,
      errors: [
        { code: 'RangesHaveGap', value: null, position: null },
        { code: 'NegativeAmount', value: '-5', position: 2 },
      ],
    });
  });

  it('keeps the status of a ProblemDetails response without an errors list', () => {
    const failure = failureOf(
      '/api/catalog/products/missing',
      { status: 404, title: 'Not found' },
      404,
    );

    expect(failure).toBeInstanceOf(ApiError);
    expect(failure).toMatchObject({ status: 404, errors: [] });
  });

  it('drops error items without a code or with a code the panel does not know', () => {
    const problem = {
      status: 400,
      errors: [
        { value: 'x' },
        'text',
        { code: 'SomethingNew', value: null, position: null },
        { code: 'InvalidPage', value: 7, position: 'a' },
      ],
    };

    const failure = failureOf('/api/catalog/products', problem, 400);

    expect(failure).toMatchObject({
      errors: [{ code: 'InvalidPage', value: null, position: null }],
    });
  });

  it('lets any other failure through untouched', () => {
    const failure = failureOf('/api/catalog/store', 'Bad gateway', 502, 'Bad Gateway');

    expect(failure).toBeInstanceOf(HttpErrorResponse);
    expect(failure).toMatchObject({ status: 502 });
  });

  it('lets successful responses through', () => {
    let body: unknown;
    http.get('/api/catalog/store').subscribe((response) => (body = response));

    backend.expectOne('/api/catalog/store').flush({ storeName: 'Tienda' });

    expect(body).toEqual({ storeName: 'Tienda' });
  });
});
