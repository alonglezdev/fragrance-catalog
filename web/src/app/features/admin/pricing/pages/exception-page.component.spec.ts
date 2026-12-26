import { HttpRequest, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Location } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { adminProduct } from '../../../../../testing/admin-products';
import { pricingConfiguration, pricingRule } from '../../../../../testing/pricing';
import { settle } from '../../../../../testing/settle';
import { AdminProduct, PricingRule } from '../../../../core/api/api-models';
import { apiErrorInterceptor } from '../../../../core/http/api-error.interceptor';
import { ToastService } from '../../../../core/toast/toast.service';
import { UnsavedChangesService } from '../../../../core/unsaved-changes/unsaved-changes.service';
import { PricingStore } from '../data-access/pricing.store';
import { ExceptionPage } from './exception-page.component';

@Component({
  selector: 'app-test-summary',
  template: 'resumen',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TestSummary {}

const product = adminProduct({
  id: 'p-1',
  brandName: 'Lattafa',
  name: 'Khamrah EDP 100ml Unisex',
  displayName: 'Khamrah EDP',
  cost: 600,
  salePrice: 1200,
});

const samePrices = { productCount: 1, changedCount: 0, lossCount: 0, totalLoss: 0, changes: [] };

describe('ExceptionPage', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });

  const newExceptionUrl = '/admin/precios/excepciones/nueva?perfume=p-1';

  const renderPage = async (
    url = newExceptionUrl,
    rules: PricingRule[] = [],
    products: AdminProduct[] = [product],
  ) => {
    const { fixture } = await render('<router-outlet />', {
      imports: [RouterOutlet],
      routes: [
        { path: 'admin/precios', component: TestSummary },
        { path: 'admin/precios/excepciones/nueva', component: ExceptionPage },
        { path: 'admin/precios/excepciones/:ruleId', component: ExceptionPage },
      ],
      providers: [
        PricingStore,
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    const backend = TestBed.inject(HttpTestingController);
    TestBed.tick();
    backend.expectOne('/api/admin/pricing').flush(pricingConfiguration({ rules }));
    backend.expectOne('/api/admin/products').flush(products);
    backend.expectOne('/api/admin/brands').flush([]);
    await settle(fixture);
    return { fixture, backend };
  };

  const isPreview = (request: HttpRequest<unknown>) =>
    request.url === '/api/admin/pricing/preview' && request.method === 'POST';

  const nextTask = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

  const answerPreviews = async (
    backend: HttpTestingController,
    response: object,
    options: { status?: number; statusText?: string } = {},
  ): Promise<unknown[]> => {
    for (let round = 0; round < 50; round++) {
      const requests = backend.match(isPreview);
      requests.forEach((request) => request.flush(response, options));
      if (requests.length > 0) {
        await nextTask();
        TestBed.tick();
        return requests.map((request) => request.request.body);
      }
      await nextTask();
    }
    throw new Error('No preview was asked for.');
  };

  const settleAnsweringExamples = async (backend: HttpTestingController): Promise<void> => {
    for (let round = 0; round < 5; round++) {
      backend.match(isPreview).forEach((request) => request.flush(samePrices));
      await nextTask();
      TestBed.tick();
    }
  };

  it('starts with the perfume chosen from the product list, on step 1 of 2', async () => {
    await renderPage();

    expect(screen.getByRole('heading', { name: 'Nueva excepción', level: 1 })).toBeTruthy();
    expect(screen.getByText('Paso 1 de 2 · Define la excepción')).toBeTruthy();
    expect(screen.getAllByText('Khamrah EDP')).toHaveLength(2);
    expect(screen.getAllByText('100 ml · Unisex')).toHaveLength(2);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('50');
  });

  it('goes from the rule to the review and saves only from the review', async () => {
    const { backend, fixture } = await renderPage();
    expect(screen.queryByRole('button', { name: 'Guardar excepción' })).toBeNull();

    fireEvent.click(screen.getByRole('radio', { name: /^Precio fijo/ }));
    fireEvent.input(screen.getByLabelText('Precio'), { target: { value: '990' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mostrar como oferta' }));
    await settle(fixture);
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente: ver qué cambia' }));

    const bodies = await answerPreviews(backend, {
      productCount: 1,
      changedCount: 1,
      lossCount: 0,
      totalLoss: 0,
      changes: [
        {
          productId: 'p-1',
          name: 'Khamrah EDP 100ml Unisex',
          displayName: 'Khamrah EDP',
          sizeMl: 100,
          gender: 'Unisex',
          brandName: 'Lattafa',
          cost: 600,
          currentPrice: 1200,
          proposedPrice: 990,
          proposedProfit: 90,
          isLowProfit: true,
        },
      ],
    });
    expect(bodies).toContainEqual({
      newRule: {
        scope: 'Product',
        targetId: 'p-1',
        action: 'FixedPrice',
        value: 990,
        startsAt: null,
        endsAt: null,
        showAsOffer: true,
      },
    });
    backend.expectNone('/api/admin/pricing/rules');

    expect(screen.getByRole('heading', { name: 'Revisar cambios', level: 1 })).toBeTruthy();
    expect(screen.getByText('Paso 2 de 2 · Nada se ha guardado todavía')).toBeTruthy();
    expect(screen.getByText('Perfume · Oferta')).toBeTruthy();
    expect(screen.getByText('Cambia 1 perfume')).toBeTruthy();
    expect(screen.getByText('Ganarías $90, menos de $150')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Guardar excepción' }));
    const saveRequest = backend.expectOne('/api/admin/pricing/rules');
    expect(saveRequest.request.method).toBe('POST');
    saveRequest.flush({});
    await settleAnsweringExamples(backend);
    backend.match('/api/admin/pricing').forEach((request) => request.flush(pricingConfiguration()));
    backend.match('/api/admin/products').forEach((request) => request.flush([product]));
    await settleAnsweringExamples(backend);

    expect(TestBed.inject(ToastService).toasts()[0]?.message).toBe('Creaste la excepción.');
    expect(TestBed.inject(Router).url).toBe('/admin/precios');
    expect(TestBed.inject(UnsavedChangesService).hasUnsavedChanges()).toBe(false);
  });

  it('has no unsaved changes with only the perfume chosen from the product list', async () => {
    await renderPage();

    expect(TestBed.inject(UnsavedChangesService).hasUnsavedChanges()).toBe(false);
  });

  it('counts the rule as unsaved as soon as a field changes', async () => {
    const { fixture } = await renderPage();

    fireEvent.input(screen.getByLabelText('Monto'), { target: { value: '150' } });
    await settle(fixture);

    expect(TestBed.inject(UnsavedChangesService).hasUnsavedChanges()).toBe(true);
  });

  const goToReview = async (backend: HttpTestingController): Promise<void> => {
    fireEvent.input(screen.getByLabelText('Monto'), { target: { value: '150' } });
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente: ver qué cambia' }));
    await answerPreviews(backend, samePrices);
    await settleAnsweringExamples(backend);
  };

  it('puts the review step in the URL, keeping the chosen perfume', async () => {
    const { backend } = await renderPage();

    await goToReview(backend);

    expect(screen.getByRole('heading', { name: 'Revisar cambios', level: 1 })).toBeTruthy();
    expect(TestBed.inject(Router).url).toBe(
      '/admin/precios/excepciones/nueva?perfume=p-1&paso=revision',
    );
  });

  it('goes back from the review to the rule as it was written', async () => {
    const { backend } = await renderPage();
    await goToReview(backend);

    fireEvent.click(screen.getByRole('button', { name: 'Regresar y editar' }));
    await settleAnsweringExamples(backend);

    expect(screen.queryByRole('heading', { name: 'Revisar cambios' })).toBeNull();
    expect(screen.getByLabelText('Monto')).toHaveProperty('value', '150');
    expect(TestBed.inject(Router).url).toBe(newExceptionUrl);
    backend.expectNone('/api/admin/pricing/rules');
  });

  it('goes back to the rule as it was written with the back button of the browser', async () => {
    const { backend } = await renderPage();
    await goToReview(backend);

    TestBed.inject(Location).back();
    await settleAnsweringExamples(backend);

    expect(screen.queryByRole('heading', { name: 'Revisar cambios' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Nueva excepción', level: 1 })).toBeTruthy();
    expect(screen.getByLabelText('Monto')).toHaveProperty('value', '150');
    expect(TestBed.inject(Router).url).toBe(newExceptionUrl);
  });

  it('opens step 1 when the address of the review is opened without a rule', async () => {
    const { backend } = await renderPage(`${newExceptionUrl}&paso=revision`);
    await settleAnsweringExamples(backend);

    expect(screen.getByRole('heading', { name: 'Nueva excepción', level: 1 })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Revisar cambios' })).toBeNull();
    expect(TestBed.inject(Router).url).toBe(newExceptionUrl);
  });

  it('stays on step 1 with the error under its field when the API rejects the rule', async () => {
    const { backend } = await renderPage();
    fireEvent.input(screen.getByLabelText('Monto'), { target: { value: '150' } });
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente: ver qué cambia' }));
    await answerPreviews(
      backend,
      { status: 400, errors: [{ code: 'DuplicateActiveRule', value: null, position: null }] },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(screen.queryByRole('heading', { name: 'Revisar cambios' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Nueva excepción', level: 1 })).toBeTruthy();
    expect(
      screen.getByText(
        'Ya hay una excepción activa para ese perfume o marca. Pausa o edita esa primero.',
      ),
    ).toBeTruthy();
  });

  it('shows the crossed-out price of an active offer from the preview of the change alone', async () => {
    const rule = pricingRule({ id: 'rule-1', targetId: 'p-1', showAsOffer: true, isActive: true });
    const { backend } = await renderPage('/admin/precios/excepciones/rule-1', [rule]);

    const bodies = await answerPreviews(backend, {
      productCount: 1,
      changedCount: 1,
      lossCount: 0,
      totalLoss: 0,
      changes: [
        {
          productId: 'p-1',
          name: 'Khamrah EDP 100ml Unisex',
          displayName: 'Khamrah EDP',
          sizeMl: 100,
          gender: 'Unisex',
          brandName: 'Lattafa',
          cost: 600,
          currentPrice: 720,
          proposedPrice: 690,
          currentCompareAtPrice: 900,
          proposedCompareAtPrice: 950,
          proposedProfit: 90,
          isLowProfit: true,
        },
      ],
    });
    await settleAnsweringExamples(backend);

    expect(
      bodies.every((body) => typeof body === 'object' && body !== null && 'ruleChange' in body),
    ).toBe(true);
    expect(
      bodies.some((body) => typeof body === 'object' && body !== null && 'ruleRemoval' in body),
    ).toBe(false);
    const crossedOut = screen.getByText('Precio anterior').nextElementSibling;
    expect(crossedOut?.textContent).toBe('$950');
  });

  const offerCheckbox = () =>
    screen.getByRole('checkbox', { name: 'Mostrar como oferta' }) as HTMLInputElement;

  const unavailableOfferHint = 'Disponible cuando el nuevo precio sea más bajo que el normal.';

  const examplePreview = (changes: { productId: string; compareAtPrice: number | null }[]) => ({
    productCount: changes.length,
    changedCount: changes.length,
    lossCount: 0,
    totalLoss: 0,
    changes: changes.map(({ productId, compareAtPrice }) => ({
      productId,
      name: 'Khamrah',
      brandName: 'Lattafa',
      cost: 600,
      currentPrice: 1200,
      proposedPrice: compareAtPrice === null ? 1500 : 990,
      currentCompareAtPrice: null,
      proposedCompareAtPrice: compareAtPrice,
      proposedProfit: 390,
      isLowProfit: false,
    })),
  });

  const writeFixedPrice = async (price: string, fixture: ComponentFixture<unknown>) => {
    fireEvent.click(screen.getByRole('radio', { name: /^Precio fijo/ }));
    fireEvent.input(screen.getByLabelText('Precio'), { target: { value: price } });
    await settle(fixture);
  };

  it('disables the offer of a perfume whose new price is not lower, and says why', async () => {
    const { backend, fixture } = await renderPage();
    await writeFixedPrice('1500', fixture);

    const bodies = await answerPreviews(
      backend,
      examplePreview([{ productId: 'p-1', compareAtPrice: null }]),
    );
    await settle(fixture);

    expect(bodies.at(-1)).toMatchObject({ newRule: { value: 1500, showAsOffer: true } });
    expect(offerCheckbox().disabled).toBe(true);
    const hint = screen.getByText(unavailableOfferHint);
    expect(offerCheckbox().getAttribute('aria-describedby')).toContain(hint.id);
    expect(screen.queryByText('Oferta')).toBeNull();
  });

  it('enables the offer of a perfume whose new price is lower', async () => {
    const { backend, fixture } = await renderPage();
    await writeFixedPrice('990', fixture);

    await answerPreviews(backend, examplePreview([{ productId: 'p-1', compareAtPrice: 1200 }]));
    await settle(fixture);

    expect(offerCheckbox().disabled).toBe(false);
    expect(screen.queryByText(unavailableOfferHint)).toBeNull();
    expect(screen.queryByText('Oferta')).toBeNull();
    fireEvent.click(offerCheckbox());
    await settle(fixture);
    expect(screen.getByText('Oferta')).toBeTruthy();
  });

  it('unticks the offer by itself when a higher value leaves it without a lower price', async () => {
    const { backend, fixture } = await renderPage();
    await writeFixedPrice('990', fixture);
    await answerPreviews(backend, examplePreview([{ productId: 'p-1', compareAtPrice: 1200 }]));
    await settle(fixture);
    fireEvent.click(offerCheckbox());
    await settle(fixture);
    expect(offerCheckbox().checked).toBe(true);

    fireEvent.input(screen.getByLabelText('Precio'), { target: { value: '1500' } });
    await settle(fixture);
    expect(offerCheckbox().checked).toBe(true);
    await answerPreviews(backend, examplePreview([{ productId: 'p-1', compareAtPrice: null }]));
    await settle(fixture);

    expect(offerCheckbox().checked).toBe(false);
    expect(offerCheckbox().disabled).toBe(true);
  });

  it('enables the offer of a brand when one of its perfumes would be on offer, not only the example', async () => {
    const brandRule = pricingRule({
      id: 'rule-b',
      scope: 'Brand',
      targetId: 'b-lattafa',
      targetName: 'Lattafa',
      targetSizeMl: null,
      targetGender: null,
      action: 'AddAmount',
      value: 100,
      showAsOffer: false,
    });
    const otherPerfume = adminProduct({ id: 'p-2', name: 'Asad', isHidden: true });
    const { backend, fixture } = await renderPage(
      '/admin/precios/excepciones/rule-b',
      [brandRule],
      [product, otherPerfume],
    );

    await answerPreviews(
      backend,
      examplePreview([
        { productId: 'p-1', compareAtPrice: null },
        { productId: 'p-2', compareAtPrice: 900 },
      ]),
    );
    await settle(fixture);

    expect(screen.getAllByText('Khamrah EDP').length).toBeGreaterThan(0);
    expect(offerCheckbox().disabled).toBe(false);
  });

  it('does not go on without a value', async () => {
    const { backend } = await renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente: ver qué cambia' }));

    expect(screen.getByText('Escribe un valor.')).toBeTruthy();
    backend.expectNone('/api/admin/pricing/preview');
  });
});
