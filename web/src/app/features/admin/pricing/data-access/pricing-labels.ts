import {
  BaseStrategy,
  PriceAction,
  PricingRuleScope,
  RoundingMode,
} from '../../../../core/api/api-models';
import { formatPrice } from '../../../../shared/util/format-price';

/** Names of the ways a cost becomes a price. */
export const priceActionLabels: Readonly<Record<PriceAction, string>> = {
  AddAmount: 'Sumar un monto',
  AddPercent: 'Sumar un porcentaje',
  FixedPrice: 'Precio fijo',
};

/** Names of the base strategies. */
export const baseStrategyLabels: Readonly<Record<BaseStrategy, string>> = {
  Ranges: 'Por rangos de costo',
  Percent: 'Porcentaje general',
};

/** Names of the rounding modes, with an example. */
export const roundingModeLabels: Readonly<Record<RoundingMode, string>> = {
  None: 'Sin redondeo',
  UpToNearestTen: 'Hacia arriba a la decena (975 → 980)',
  EndsInNine: 'Terminar en 9 (1,372 → 1,379)',
};

/** Names of the targets of an exception. */
export const ruleScopeLabels: Readonly<Record<PricingRuleScope, string>> = {
  Brand: 'Marca',
  Product: 'Perfume',
};

/** Texts of the search that picks the target of a new exception, by what it targets. */
export const ruleTargetTexts: Readonly<
  Record<
    PricingRuleScope,
    {
      readonly searchLabel: string;
      readonly searchPlaceholder: string;
      readonly matchesLabel: string;
      readonly noMatches: string;
    }
  >
> = {
  Product: {
    searchLabel: 'Buscar perfume',
    searchPlaceholder: 'Nombre o marca',
    matchesLabel: 'Perfumes encontrados',
    noMatches: 'Ningún perfume coincide.',
  },
  Brand: {
    searchLabel: 'Buscar marca',
    searchPlaceholder: 'Nombre de la marca',
    matchesLabel: 'Marcas encontradas',
    noMatches: 'Ninguna marca coincide.',
  },
};

/** What an action and value do, in a few words: "+ $200", "+ 15 %" or "Precio fijo $1,500". */
export function describePriceAction(action: PriceAction, value: number): string {
  switch (action) {
    case 'AddAmount':
      return `+ ${formatPrice(value)}`;
    case 'AddPercent':
      return `+ ${value} %`;
    case 'FixedPrice':
      return `Precio fijo ${formatPrice(value)}`;
  }
}

/** Texts of the toasts that confirm a saved pricing change, by the kind of change. */
export const pricingSavedLabels = {
  settings: 'Guardaste la configuración de precios.',
  ranges: 'Guardaste los rangos.',
  newRule: 'Creaste la regla.',
  ruleChange: 'Guardaste la regla.',
  activateRule: 'Activaste la regla.',
  deactivateRule: 'Desactivaste la regla.',
} as const;

/** Heading of the rule form, creating or editing. */
export const ruleFormTitles = {
  create: 'Nueva regla',
  edit: 'Editar regla',
} as const;
