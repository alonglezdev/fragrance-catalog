import { adminProduct } from '../../../../../testing/admin-products';
import { pricingRule } from '../../../../../testing/pricing';
import {
  exceptionDateNotes,
  exceptionFilterLabel,
  exceptionPeriodText,
  exceptionSentence,
  filterExceptions,
  offerOnlyChange,
  perfumeChoices,
  percentExample,
  pricingDetails,
  rangeCostText,
  rangeDraftCostText,
  rangeDraftValueText,
  reviewSummaryOf,
  reviewTitle,
  ruleUsedText,
  unchangedNote,
} from './pricing-labels';
import { endsAtOf, startsAtOf } from './rule-dates';

const now = new Date(2026, 11, 3, 12);

describe('pricing labels', () => {
  const previewItem = {
    productId: 'p-1',
    name: 'Hawas EDP 100ml Men',
    displayName: 'Hawas EDP',
    sizeMl: 100,
    gender: 'Men' as const,
    pieceCount: null,
    brandName: 'Rasasi',
    cost: 800,
    currentPrice: 1000,
    proposedPrice: 1000,
    currentCompareAtPrice: null,
    proposedCompareAtPrice: null,
    proposedProfit: 200,
    isLowProfit: false,
  };

  it('describes a perfume that keeps its price and only gains, loses or changes its offer', () => {
    expect(offerOnlyChange({ ...previewItem, proposedCompareAtPrice: 1200 })).toEqual({
      text: 'Mismo precio, ahora se muestra como oferta',
      compareAtPrice: 1200,
    });
    expect(offerOnlyChange({ ...previewItem, currentCompareAtPrice: 1200 })).toEqual({
      text: 'Ya no se muestra como oferta',
      compareAtPrice: null,
    });
    expect(
      offerOnlyChange({
        ...previewItem,
        currentCompareAtPrice: 1200,
        proposedCompareAtPrice: 1300,
      }),
    ).toEqual({ text: 'Mismo precio, cambia el precio tachado', compareAtPrice: 1300 });
  });

  it('leaves the usual description to a perfume whose price changes', () => {
    expect(
      offerOnlyChange({ ...previewItem, proposedPrice: 900, proposedCompareAtPrice: 1000 }),
    ).toBeNull();
    expect(offerOnlyChange(previewItem)).toBeNull();
  });

  it('sums up the costs of a range being edited, with an ellipsis for an empty field', () => {
    expect(rangeDraftCostText({ minCost: 0, maxCost: 1000 })).toBe('De $0 a menos de $1,000');
    expect(rangeDraftCostText({ minCost: 2000, maxCost: null })).toBe('De $2,000 en adelante');
    expect(rangeDraftCostText({ minCost: null, maxCost: 500 })).toBe('De … a menos de $500');
  });

  it('sums up what a range being edited adds', () => {
    expect(rangeDraftValueText({ action: 'AddAmount', value: 200 })).toBe('+ $200');
    expect(rangeDraftValueText({ action: 'AddPercent', value: 10 })).toBe('+ 10%');
    expect(rangeDraftValueText({ action: 'AddAmount', value: null })).toBe('+ …');
  });

  it('says what each kind of exception does to the price', () => {
    expect(exceptionSentence('FixedPrice', 1350)).toBe('Siempre se vende en $1,350');
    expect(exceptionSentence('AddPercent', 10)).toBe('Lo que cuesta + 10%');
    expect(exceptionSentence('AddAmount', 150)).toBe('Lo que cuesta + $150');
  });

  it('explains the general percent with a perfume that costs $1,000, without rounding', () => {
    expect(percentExample(50)).toBe(
      'Con 50%, a un perfume que te cuesta $1,000 le sumas $500 de ganancia, y se vende en $1,500.',
    );
    expect(percentExample(12.5)).toBe(
      'Con 12.5%, a un perfume que te cuesta $1,000 le sumas $125 de ganancia, y se vende en $1,125.',
    );
    expect(percentExample(null)).toBe('Escribe un porcentaje para ver un ejemplo.');
  });

  it('describes each range by the costs it covers', () => {
    expect(rangeCostText({ minCost: 0, maxCost: 1000 })).toBe('Cuesta menos de $1,000');
    expect(rangeCostText({ minCost: 1000, maxCost: 2000 })).toBe(
      'Cuesta de $1,000 a menos de $2,000',
    );
    expect(rangeCostText({ minCost: 1000, maxCost: null })).toBe('Cuesta $1,000 o más');
  });

  it('gives the rounding and the minimum profit, each with its name', () => {
    expect(pricingDetails({ roundingMode: 'UpToNearestTen', minProfit: 100 })).toEqual([
      { label: 'Redondeo', value: 'Hacia arriba, a la decena' },
      { label: 'Avisarme si gano menos de', value: '$100' },
    ]);
  });

  it('names the rule that set the price of a perfume', () => {
    const productRule = pricingRule({ id: 'own', action: 'FixedPrice', value: 1350 });
    const brandRule = pricingRule({ id: 'brand', scope: 'Brand', targetName: 'Rasasi' });
    const rules = [productRule, brandRule];

    expect(
      ruleUsedText(adminProduct({ appliedRuleType: 'ProductRule', appliedRuleId: 'own' }), rules),
    ).toBe('Se calcula con excepción del perfume (precio fijo $1,350)');
    expect(
      ruleUsedText(adminProduct({ appliedRuleType: 'BrandRule', appliedRuleId: 'brand' }), rules),
    ).toBe('Se calcula con excepción de Rasasi');
    expect(ruleUsedText(adminProduct({ appliedRuleType: 'BaseRange' }), rules)).toBe(
      'Se calcula con ganancia general',
    );
  });

  it('shows only the active exceptions or all of them, counting each', () => {
    const rules = [pricingRule({ id: 'active' }), pricingRule({ id: 'paused', isActive: false })];

    expect(filterExceptions(rules, 'active').map((rule) => rule.id)).toEqual(['active']);
    expect(filterExceptions(rules, 'all').map((rule) => rule.id)).toEqual(['active', 'paused']);
    expect(exceptionFilterLabel('active', 1)).toBe('Activas (1)');
    expect(exceptionFilterLabel('all', 2)).toBe('Todas (2)');
  });

  it('tells when an exception starts later and when it ends', () => {
    const rule = { startsAt: startsAtOf('2026-12-10'), endsAt: endsAtOf('2026-12-31') };

    expect(exceptionDateNotes(rule, now)).toEqual(['Empieza el 10 dic', 'Termina el 31 dic']);
    expect(exceptionDateNotes({ startsAt: null, endsAt: endsAtOf('2026-11-30') }, now)).toEqual([
      'Terminó el 30 nov',
    ]);
    expect(exceptionDateNotes({ startsAt: null, endsAt: endsAtOf('2027-01-15') }, now)).toEqual([
      'Termina el 15 ene 2027',
    ]);
  });

  it('says from when until when an exception applies', () => {
    expect(exceptionPeriodText({ startsAt: null, endsAt: endsAtOf('2026-12-31') }, now)).toBe(
      'Desde hoy hasta el 31 dic',
    );
    expect(exceptionPeriodText({ startsAt: startsAtOf('2026-12-10'), endsAt: null }, now)).toBe(
      'Desde el 10 dic hasta que la pauses',
    );
  });

  it('sums up a brand offer for the review', () => {
    const summary = reviewSummaryOf(
      {
        kind: 'newRule',
        target: {
          targetName: 'Rasasi',
          targetSizeMl: null,
          targetGender: null,
          targetPieceCount: null,
        },
        rule: {
          scope: 'Brand',
          targetId: 'b-1',
          action: 'AddPercent',
          value: 10,
          startsAt: null,
          endsAt: endsAtOf('2026-12-31'),
          showAsOffer: true,
        },
      },
      now,
    );

    expect(summary).toEqual({
      title: 'Rasasi',
      isOffer: true,
      lines: ['Lo que cuesta + 10%', 'Desde hoy hasta el 31 dic'],
      details: [],
    });
  });

  it('leaves the perfume out of the lines of the review, which shows it apart', () => {
    const rule = pricingRule({ action: 'FixedPrice', value: 990 });

    expect(reviewSummaryOf({ kind: 'removeRule', rule }, now)).toEqual({
      title: 'Eliminar excepción',
      isOffer: false,
      lines: ['Siempre se vende en $990'],
      details: [],
    });
  });

  it('counts the perfumes that change in the title of the review', () => {
    expect(reviewTitle(0)).toBe('Ningún precio cambia');
    expect(reviewTitle(1)).toBe('Cambia 1 perfume');
    expect(reviewTitle(1200)).toBe('Cambian 1,200 perfumes');
  });

  it('offers perfumes by the name customers see, told apart by their audience', () => {
    const eros = { brandName: 'Versace', displayName: 'Eros EDT' };
    const choices = perfumeChoices([
      adminProduct({ ...eros, id: 'a', name: 'Eros EDT 100ml Dama', gender: 'Women' }),
      adminProduct({ ...eros, id: 'b', name: 'Eros EDT 100ml Caballero', gender: 'Men' }),
    ]);

    expect(choices.map((choice) => choice.label)).toEqual([
      'Versace Eros EDT 100 ml Dama',
      'Versace Eros EDT 100 ml Caballero',
    ]);
    expect(choices.map((choice) => choice.perfume.displayName)).toEqual(['Eros EDT', 'Eros EDT']);
  });

  it('tells apart by their pieces or their photo the perfumes that share the rest', () => {
    const set = { brandName: 'Givenchy', displayName: 'Gentleman Society EDP' };
    const choices = perfumeChoices([
      adminProduct({ ...set, id: 'a', pieceCount: 2, mainImageUrl: 'https://fotos.test/a.jpg' }),
      adminProduct({ ...set, id: 'b', pieceCount: 3, mainImageUrl: 'https://fotos.test/b.jpg' }),
    ]);

    expect(choices.map((choice) => choice.label)).toEqual([
      'Givenchy Gentleman Society EDP 100 ml Unisex, estuche de 2 piezas',
      'Givenchy Gentleman Society EDP 100 ml Unisex, estuche de 3 piezas',
    ]);
    expect(choices.map((choice) => choice.imageUrl)).toEqual([
      'https://fotos.test/a.jpg',
      'https://fotos.test/b.jpg',
    ]);
  });

  it('notes the perfumes of a brand that keep their own exception', () => {
    const products = [
      adminProduct({
        id: 'a',
        brandId: 'b-rasasi',
        displayName: 'Hawas',
        appliedRuleType: 'ProductRule',
      }),
      adminProduct({
        id: 'b',
        brandId: 'b-rasasi',
        displayName: 'Fattan',
        appliedRuleType: 'BrandRule',
      }),
      adminProduct({
        id: 'c',
        brandId: 'b-lattafa',
        displayName: 'Asad',
        appliedRuleType: 'ProductRule',
      }),
      adminProduct({
        id: 'e',
        brandId: 'b-otra',
        brandName: 'Rasasi',
        displayName: 'Homónima',
        appliedRuleType: 'ProductRule',
      }),
    ];
    const rasasi = { id: 'b-rasasi', name: 'Rasasi' };

    expect(unchangedNote(rasasi, products)).toEqual({
      title: '1 perfume de Rasasi no cambia',
      detail: 'Hawas 100 ml Unisex tiene su propia excepción y esa gana sobre la de la marca.',
    });
    expect(
      unchangedNote(rasasi, [
        ...products,
        adminProduct({
          id: 'd',
          brandId: 'b-rasasi',
          displayName: 'Shuhrah',
          sizeMl: null,
          appliedRuleType: 'ProductRule',
        }),
      ])?.detail,
    ).toBe(
      'Hawas 100 ml Unisex y Shuhrah Unisex tienen su propia excepción y esa gana sobre la de la marca.',
    );
    expect(unchangedNote({ id: 'b-afnan', name: 'Afnan' }, products)).toBeNull();
  });
});
