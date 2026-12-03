import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { render, screen } from '@testing-library/angular';
import { adminProduct } from '../../../../../testing/admin-products';
import { pricingConfiguration } from '../../../../../testing/pricing';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { PricingPage } from './pricing-page.component';

describe('PricingPage', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
      this.open = false;
    };
  });

  const renderPage = async (queryParams: Record<string, string>) => {
    const result = await render(PricingPage, {
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } },
        },
      ],
    });
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend.expectOne('/api/admin/pricing').flush(pricingConfiguration({ rules: [] }));
    backend
      .expectOne('/api/admin/products')
      .flush([adminProduct({ id: 'p-7', name: 'Asad', brandName: 'Lattafa' }), adminProduct()]);
    backend.expectOne('/api/admin/brands').flush([{ id: 'b-1', name: 'Lattafa', slug: 'lattafa' }]);
    await result.fixture.whenStable();
    return result;
  };

  it('opens a new rule with the perfume chosen in the product list', async () => {
    await renderPage({ perfume: 'p-7' });

    expect(screen.getByRole('heading', { name: 'Nueva regla' })).toBeTruthy();
    expect(screen.getByText('Lattafa Asad')).toBeTruthy();
  });

  it('keeps the rule form closed when no perfume was chosen', async () => {
    await renderPage({});

    expect(screen.queryByText('Lattafa Asad')).toBeNull();
  });
});
