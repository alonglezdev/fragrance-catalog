import { AppliedRuleType } from '../api/api-models';
import {
  adminExceptionPath,
  adminNewExceptionPath,
  adminProductsPath,
  pricingProductParam,
  productSearchParam,
} from '../navigation/admin-links';

/** What set the price of a perfume, in the words of Precios. */
export const priceSourceLabels: Readonly<Record<AppliedRuleType, string>> = {
  ProductRule: 'Excepción del perfume',
  BrandRule: 'Excepción de la marca',
  BaseRange: 'Ganancia general',
  BasePercent: 'Ganancia general',
};

/** Texts of the link to the perfume's own exception: edit it when it has one, create it when it does not. */
export const exceptionActionLabels = {
  create: 'Crear excepción',
  edit: 'Editar excepción',
} as const;

/** Text of the link that opens the product list already searching a perfume. */
export const showInProductsLabel = 'Ver en Productos';

/** What a screen reader adds after a profit that is a loss or under the minimum, which sighted users read from its color. */
export const profitNotes = { loss: 'con pérdida', low: 'baja' } as const;

/** A link of the panel: its text, its address and the query params it opens with. */
export interface PanelLink {
  /** Text of the link. */
  readonly label: string;
  /** Address inside the panel. */
  readonly path: string;
  /** Query params the address opens with, if any. */
  readonly queryParams?: Readonly<Record<string, string>>;
}

/** A perfume whose price comes from a rule, as alerts and the summary know it. */
export interface PricedPerfume {
  /** Identifier of the perfume. */
  readonly productId: string;
  /** Name as the supplier wrote it, which the product list searches. */
  readonly name: string;
  /** Kind of rule that sets the price. */
  readonly appliedRuleType: AppliedRuleType;
  /** Exception that sets the price, or null under the general profit. */
  readonly appliedRuleId: string | null;
}

/** Whether an exception, of the perfume or of its brand, sets the price. */
export function isPricedByException(perfume: PricedPerfume): boolean {
  return (
    perfume.appliedRuleId !== null &&
    (perfume.appliedRuleType === 'ProductRule' || perfume.appliedRuleType === 'BrandRule')
  );
}

/** Link to the product list searching this perfume. */
export function productsSearchLink(perfume: Pick<PricedPerfume, 'name'>): PanelLink {
  return {
    label: showInProductsLabel,
    path: adminProductsPath,
    queryParams: { [productSearchParam]: perfume.name },
  };
}

/**
 * Where to fix the price of a perfume: the exception that sets it, or a new exception for it plus the perfume in Productos
 * when the general profit sets it.
 */
export function priceActionsOf(perfume: PricedPerfume): readonly PanelLink[] {
  if (isPricedByException(perfume) && perfume.appliedRuleId) {
    return [{ label: exceptionActionLabels.edit, path: adminExceptionPath(perfume.appliedRuleId) }];
  }
  return [
    {
      label: exceptionActionLabels.create,
      path: adminNewExceptionPath,
      queryParams: { [pricingProductParam]: perfume.productId },
    },
    productsSearchLink(perfume),
  ];
}
