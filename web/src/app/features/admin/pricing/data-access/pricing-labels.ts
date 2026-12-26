import {
  AdminProduct,
  PriceAction,
  PriceRangeDefinition,
  PricingPreviewItem,
  PricingRule,
  PricingRuleScope,
  PricingSettingsValues,
  RoundingMode,
} from '../../../../core/api/api-models';
import { targetPerfumeOf } from '../../../../core/price-source/rule-target';
import { ChoiceOption } from '../../../../shared/ui/choice-group/choice-group.component';
import { SegmentedOption } from '../../../../shared/ui/segmented-control/segmented-control.component';
import { SelectOption } from '../../../../shared/ui/select-field/select-field.component';
import { countText } from '../../../../shared/util/count-text';
import { formatPrice } from '../../../../shared/util/format-price';
import { PerfumeIdentity, perfumeText } from '../../../../shared/util/perfume-text';
import { exceptionOf, PricingChange, PricingChangeKind } from './pricing-change';
import { RangeDraft } from './range-drafts';
import { dayText } from '../../../../shared/util/panel-dates';
import { lastDayOf } from './rule-dates';

const percentFormat = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });
const countFormat = new Intl.NumberFormat('es-MX');
const exampleCost = 1000;
const percentBase = 100;
const maxNamedPerfumes = 3;

/** A perfume to choose from in Precios. */
export interface PerfumeChoice {
  /** Id of the perfume. */
  readonly id: string;
  /** Brand, name, size and audience in one line, which the search looks in. */
  readonly label: string;
  /** The perfume as the panel shows it. */
  readonly perfume: PerfumeIdentity;
  /** Brand of the perfume. */
  readonly brandName: string;
  /** Photo of the perfume, or null when it has none. */
  readonly imageUrl: string | null;
}

/** The perfumes to choose from in Precios, by the name customers see and with their photo. */
export function perfumeChoices(products: readonly AdminProduct[]): PerfumeChoice[] {
  return products.map(
    ({ id, brandName, displayName, sizeMl, gender, pieceCount, mainImageUrl }) => {
      const perfume = { displayName, sizeMl, gender, pieceCount };
      return {
        id,
        brandName,
        label: `${brandName} ${perfumeText(perfume)}`,
        perfume,
        imageUrl: mainImageUrl,
      };
    },
  );
}

/** A percent as the panel writes it: "10%" or "12.5%". */
export function formatPercent(value: number): string {
  return `${percentFormat.format(value)}%`;
}

/** Name of the target of an exception, as the label of its card. */
export const scopeLabels: Readonly<Record<PricingRuleScope, string>> = {
  Product: 'Perfume',
  Brand: 'Marca',
};

/** Answers of "¿Para qué es?" in a new exception. */
export const scopeChoices: readonly ChoiceOption[] = [
  { value: 'Product', label: 'Un perfume' },
  { value: 'Brand', label: 'Una marca' },
];

/** Answers of "¿Cómo quieres el precio?" in an exception. */
export const priceActionChoices: readonly ChoiceOption[] = [
  { value: 'AddAmount', label: 'Costo + un monto', description: 'Ej. le sumas $250 a cada uno.' },
  {
    value: 'AddPercent',
    label: 'Costo + un porcentaje',
    description: 'Ej. 10% de lo que te cuesta cada uno.',
  },
  {
    value: 'FixedPrice',
    label: 'Precio fijo',
    description: 'Siempre el mismo precio, cueste lo que cueste.',
  },
];

/** Label of the value field of an exception, by how it sets the price. */
export const priceValueLabels: Readonly<Record<PriceAction, string>> = {
  AddAmount: 'Monto',
  AddPercent: 'Porcentaje',
  FixedPrice: 'Precio',
};

/** Answers of "¿Cómo quieres ganar?" in the general profit. */
export const strategyChoices: readonly ChoiceOption[] = [
  { value: 'Ranges', label: 'Según lo que cuesta' },
  { value: 'Percent', label: 'Un mismo porcentaje para todos' },
];

/** Options of "Redondear el precio", each with what it does to a price of $1,637. */
export const roundingOptions: readonly SelectOption[] = [
  { value: 'None', label: 'Sin redondeo ($1,637)' },
  { value: 'UpToNearestTen', label: 'Hacia arriba, a la decena ($1,640)' },
  { value: 'EndsInNine', label: 'Que termine en 9 ($1,639)' },
];

const roundingInWords: Readonly<Record<RoundingMode, string>> = {
  None: 'Sin redondeo',
  UpToNearestTen: 'Hacia arriba, a la decena',
  EndsInNine: 'Que termine en 9',
};

/** Options of the unit of a range: an amount in pesos or a percent of the cost. */
export const rangeUnitOptions: readonly SegmentedOption[] = [
  { value: 'AddAmount', label: '$', accessibleLabel: 'pesos' },
  { value: 'AddPercent', label: '%', accessibleLabel: 'porcentaje' },
];

/** Texts of the search that picks a perfume or a brand. */
export interface TargetSearchTexts {
  /** Label of the search field. */
  readonly label: string;
  /** Example inside the empty field. */
  readonly placeholder: string;
  /** Name of the list of matches. */
  readonly matchesLabel: string;
  /** Message when nothing matches. */
  readonly noMatches: string;
}

/** Texts of the search of the target of an exception, by what it targets. */
export const targetSearchTexts: Readonly<Record<PricingRuleScope, TargetSearchTexts>> = {
  Product: {
    label: 'Buscar perfume',
    placeholder: 'Nombre o marca',
    matchesLabel: 'Perfumes encontrados',
    noMatches: 'Ningún perfume coincide.',
  },
  Brand: {
    label: 'Buscar marca',
    placeholder: 'Nombre de la marca',
    matchesLabel: 'Marcas encontradas',
    noMatches: 'Ninguna marca coincide.',
  },
};

/** What is added to the cost, in a few words: "+ $200" or "+ 10%". */
export function addedValueText(action: PriceAction, value: number): string {
  return action === 'AddPercent' ? `+ ${formatPercent(value)}` : `+ ${formatPrice(value)}`;
}

/** What an exception does to the price: "Siempre se vende en $1,350", "Lo que cuesta + 10%" or "Lo que cuesta + $150". */
export function exceptionSentence(action: PriceAction, value: number): string {
  return action === 'FixedPrice'
    ? `Siempre se vende en ${formatPrice(value)}`
    : `Lo que cuesta ${addedValueText(action, value)}`;
}

/** Which costs a range covers: "Cuesta menos de $1,000", "Cuesta de $1,000 a menos de $2,000" or "Cuesta $2,000 o más". */
export function rangeCostText(range: Pick<PriceRangeDefinition, 'minCost' | 'maxCost'>): string {
  const { minCost, maxCost } = range;
  if (maxCost === null) {
    return minCost === 0 ? 'Cualquier costo' : `Cuesta ${formatPrice(minCost)} o más`;
  }
  return minCost === 0
    ? `Cuesta menos de ${formatPrice(maxCost)}`
    : `Cuesta de ${formatPrice(minCost)} a menos de ${formatPrice(maxCost)}`;
}

const emptyFieldText = '…';

const draftPriceText = (amount: number | null): string =>
  amount === null ? emptyFieldText : formatPrice(amount);

/** Costs of a range being edited, as its folded row reads: "De $0 a menos de $1,000" or "De $2,000 en adelante". */
export function rangeDraftCostText(range: Pick<RangeDraft, 'minCost' | 'maxCost'>): string {
  const from = `De ${draftPriceText(range.minCost)}`;
  return range.maxCost === null
    ? `${from} en adelante`
    : `${from} a menos de ${draftPriceText(range.maxCost)}`;
}

/** What a range being edited adds, as its folded row reads: "+ $200", "+ 10%" or "+ …" while it is empty. */
export function rangeDraftValueText(range: Pick<RangeDraft, 'action' | 'value'>): string {
  return range.value === null ? `+ ${emptyFieldText}` : addedValueText(range.action, range.value);
}

/** The general profit by percent in words: "Lo que cuesta + 50%". */
export function percentStrategyText(percent: number): string {
  return `Lo que cuesta + ${formatPercent(percent)}`;
}

/** One setting of the general profit, with its name. */
export interface PricingDetail {
  /** Name of the setting. */
  readonly label: string;
  /** Its value in words. */
  readonly value: string;
}

/** The rounding and the minimum profit, each with its name, below the general profit. */
export function pricingDetails(
  settings: Pick<PricingSettingsValues, 'roundingMode' | 'minProfit'>,
): PricingDetail[] {
  return [
    { label: 'Redondeo', value: roundingInWords[settings.roundingMode] },
    { label: 'Avisarme si gano menos de', value: formatPrice(settings.minProfit) },
  ];
}

/**
 * Example under the percent of the general profit, with a fixed cost of $1,000 and no rounding. It only explains what
 * the percent means; real prices always come from the API.
 */
export function percentExample(percent: number | null): string {
  if (percent === null) {
    return 'Escribe un porcentaje para ver un ejemplo.';
  }
  const profit = (exampleCost * percent) / percentBase;
  return `Con ${formatPercent(percent)}, a un perfume que te cuesta ${formatPrice(exampleCost)} le sumas ${formatPrice(profit)} de ganancia, y se vende en ${formatPrice(exampleCost + profit)}.`;
}

/** What set the price of a perfume: "Se calcula con excepción de Rasasi", or "ganancia general". */
export function ruleUsedText(product: AdminProduct, rules: readonly PricingRule[]): string {
  const rule = rules.find((candidate) => candidate.id === product.appliedRuleId);
  switch (product.appliedRuleType) {
    case 'ProductRule':
      return rule
        ? `Se calcula con excepción del perfume (${ruleInParentheses(rule)})`
        : 'Se calcula con excepción del perfume';
    case 'BrandRule':
      return rule
        ? `Se calcula con excepción de ${rule.targetName}`
        : 'Se calcula con excepción de la marca';
    default:
      return 'Se calcula con ganancia general';
  }
}

const ruleInParentheses = (rule: PricingRule): string =>
  rule.action === 'FixedPrice'
    ? `precio fijo ${formatPrice(rule.value)}`
    : addedValueText(rule.action, rule.value);

/** Notes about the dates of an exception: when it starts, if later, and when it ends or ended. */
export function exceptionDateNotes(
  rule: Pick<PricingRule, 'startsAt' | 'endsAt'>,
  now: Date,
): string[] {
  const notes: string[] = [];
  if (rule.startsAt && new Date(rule.startsAt) > now) {
    notes.push(`Empieza el ${dayText(new Date(rule.startsAt), now)}`);
  }
  if (rule.endsAt) {
    const lastDay = dayText(lastDayOf(rule.endsAt), now);
    notes.push(new Date(rule.endsAt) > now ? `Termina el ${lastDay}` : `Terminó el ${lastDay}`);
  }
  return notes;
}

/** When an exception applies, for the review: "Desde hoy hasta el 31 de diciembre" or "Desde hoy hasta que la pauses". */
export function exceptionPeriodText(
  rule: Pick<PricingRule, 'startsAt' | 'endsAt'>,
  now: Date,
): string {
  const startsLater = rule.startsAt !== null && new Date(rule.startsAt) > now;
  const from =
    startsLater && rule.startsAt
      ? `Desde el ${dayText(new Date(rule.startsAt), now)}`
      : 'Desde hoy';
  const until = rule.endsAt
    ? `hasta el ${dayText(lastDayOf(rule.endsAt), now)}`
    : 'hasta que la pauses';
  return `${from} ${until}`;
}

/** Which exceptions the list shows: only the active ones, or all. */
export type ExceptionFilter = 'active' | 'all';

/** The exceptions a filter shows, in the order the API gave them. */
export function filterExceptions(
  rules: readonly PricingRule[],
  filter: ExceptionFilter,
): PricingRule[] {
  return filter === 'active' ? rules.filter((rule) => rule.isActive) : [...rules];
}

/** What the list of exceptions says when it has nothing to show. */
export const exceptionEmptyTexts = {
  none: 'Todavía no tienes excepciones: todos los precios salen de la ganancia general.',
  noneActive: 'No hay excepciones activas.',
} as const;

/** Text of each chip of the exception filter, with how many exceptions it shows. */
export function exceptionFilterLabel(filter: ExceptionFilter, count: number): string {
  return `${filter === 'active' ? 'Activas' : 'Todas'} (${countFormat.format(count)})`;
}

/** What a change is, on top of its review. The perfume of an exception is shown apart, with its size and audience. */
export interface ReviewSummary {
  /** What is changed: the general profit, what is done to an exception, or the brand of a new one; null for a perfume. */
  readonly title: string | null;
  /** Whether customers will see the new price as an offer. */
  readonly isOffer: boolean;
  /** What the change does and when, one line each. */
  readonly lines: readonly string[];
  /** Settings of the general profit; empty for an exception. */
  readonly details: readonly PricingDetail[];
}

/** Describes a change on top of its review. */
export function reviewSummaryOf(change: PricingChange, now: Date): ReviewSummary {
  if (change.kind === 'general') {
    return generalSummary(change.settings, change.ranges);
  }
  const exception = exceptionOf(change);
  if (!exception) {
    return { title: null, isOffer: false, lines: [], details: [] };
  }
  const brandName = targetPerfumeOf(exception) ? null : exception.targetName;
  const sentence = exceptionSentence(exception.action, exception.value);
  switch (change.kind) {
    case 'newRule':
    case 'ruleChange':
      return {
        title: brandName,
        isOffer: exception.showAsOffer,
        lines: [sentence, exceptionPeriodText(exception, now)],
        details: [],
      };
    default:
      return {
        title: reviewActionTitles[change.kind],
        isOffer: false,
        lines: [brandName, sentence].filter((line) => line !== null),
        details: [],
      };
  }
}

const reviewActionTitles: Readonly<Record<'pauseRule' | 'resumeRule' | 'removeRule', string>> = {
  pauseRule: 'Pausar excepción',
  resumeRule: 'Reanudar excepción',
  removeRule: 'Eliminar excepción',
};

const generalSummary = (
  settings: PricingSettingsValues,
  ranges: readonly PriceRangeDefinition[] | null,
): ReviewSummary => ({
  title: 'Ganancia general',
  isOffer: false,
  lines: [
    settings.activeBaseStrategy === 'Percent' || !ranges
      ? percentStrategyText(settings.basePercent)
      : `Según lo que cuesta, en ${rangeCountText(ranges.length)}`,
  ],
  details: pricingDetails(settings),
});

const rangeCountText = (count: number): string =>
  count === 1 ? '1 rango' : `${countFormat.format(count)} rangos`;

/** Big title of the review: how many perfumes change their price. */
export function reviewTitle(changedCount: number): string {
  if (changedCount === 0) {
    return 'Ningún precio cambia';
  }
  return changedCount === 1
    ? 'Cambia 1 perfume'
    : `Cambian ${countFormat.format(changedCount)} perfumes`;
}

/** Which step of creating or editing an exception a screen is. */
export const exceptionSteps = { define: 'Paso 1 de 2', review: 'Paso 2 de 2' } as const;

/** Line under the title of every review, so nobody thinks the change is already live. */
export const nothingSavedText = 'Nada se ha guardado todavía';

/** Profit of a perfume after the change. */
export function profitText(profit: number): string {
  return `Ganas ${formatPrice(profit)}`;
}

/** Warning when the new price is under the cost: "Pierdes $275 con este precio". */
export function lossWarning(profit: number): string {
  return `Pierdes ${formatPrice(-profit)} con este precio`;
}

/** Warning when the new profit is under the minimum: "Ganarías $87, menos de $100". */
export function lowProfitWarning(profit: number, minProfit: number): string {
  return `Ganarías ${formatPrice(profit)}, menos de ${formatPrice(minProfit)}`;
}

/** What the review says of a perfume that keeps its price and only changes how it is shown as an offer. */
export const offerOnlyTexts = {
  nowOffer: 'Mismo precio, ahora se muestra como oferta',
  noLongerOffer: 'Ya no se muestra como oferta',
  newCompareAtPrice: 'Mismo precio, cambia el precio tachado',
} as const;

/** A perfume of the review whose price stays and whose crossed-out offer price changes. */
export interface OfferOnlyChange {
  /** What happens to the offer, in words. */
  readonly text: string;
  /** Crossed-out price customers will see, or null when it is no longer an offer. */
  readonly compareAtPrice: number | null;
}

/**
 * How the review describes a perfume whose only change is the crossed-out price: shown as an offer from now on, no
 * longer an offer, or with another crossed-out price. Null when its price changes or nothing about the offer does.
 */
export function offerOnlyChange(item: PricingPreviewItem): OfferOnlyChange | null {
  const { currentCompareAtPrice, proposedCompareAtPrice } = item;
  if (
    item.currentPrice !== item.proposedPrice ||
    currentCompareAtPrice === proposedCompareAtPrice
  ) {
    return null;
  }
  if (proposedCompareAtPrice === null) {
    return { text: offerOnlyTexts.noLongerOffer, compareAtPrice: null };
  }
  const text =
    currentCompareAtPrice === null ? offerOnlyTexts.nowOffer : offerOnlyTexts.newCompareAtPrice;
  return { text, compareAtPrice: proposedCompareAtPrice };
}

/** Texts of the review of a pricing change. */
export const reviewLabels = {
  perfume: 'Perfume',
  today: 'Hoy',
  after: 'Después',
  profit: 'Ganancia',
  losses: 'Con pérdida',
  lowProfits: 'Con ganancia baja',
  listed: (listedCount: number, changedCount: number) =>
    `Aquí ves los primeros ${countFormat.format(listedCount)} de ${countFormat.format(changedCount)}.`,
  showRest: (hiddenCount: number) =>
    hiddenCount === 1 ? 'Ver el restante' : `Ver los ${countFormat.format(hiddenCount)} restantes`,
} as const;

/** Note of the review of a brand change about the perfumes of the brand that keep their own exception. */
export interface UnchangedNote {
  /** "2 perfumes de Rasasi no cambian". */
  readonly title: string;
  /** Which perfumes, and why. */
  readonly detail: string;
}

/**
 * The perfumes of a brand whose price comes from their own exception, which wins over the one of the brand; null when
 * there are none. The brand is matched by id; its name is only for the text.
 */
export function unchangedNote(
  brand: { readonly id: string; readonly name: string },
  products: readonly AdminProduct[],
): UnchangedNote | null {
  const brandName = brand.name;
  const names = products
    .filter((product) => product.brandId === brand.id && product.appliedRuleType === 'ProductRule')
    .map((product) => perfumeText(product));
  if (names.length === 0) {
    return null;
  }
  const title =
    names.length === 1
      ? `1 perfume de ${brandName} no cambia`
      : `${countFormat.format(names.length)} perfumes de ${brandName} no cambian`;
  const detail =
    names.length === 1
      ? `${names[0]} tiene su propia excepción y esa gana sobre la de la marca.`
      : `${listOfNames(names)} tienen su propia excepción y esa gana sobre la de la marca.`;
  return { title, detail };
}

const listOfNames = (names: readonly string[]): string => {
  if (names.length > maxNamedPerfumes) {
    const othersCount = names.length - maxNamedPerfumes;
    const others = othersCount === 1 ? '1 más' : `${countFormat.format(othersCount)} más`;
    return `${names.slice(0, maxNamedPerfumes).join(', ')} y ${others}`;
  }
  return `${names.slice(0, -1).join(', ')} y ${names.at(-1)}`;
};

/** Text of the main button of the review, by the change. */
export const reviewSaveLabels: Readonly<Record<PricingChangeKind, string>> = {
  general: 'Guardar cambios',
  newRule: 'Guardar excepción',
  ruleChange: 'Guardar excepción',
  pauseRule: 'Pausar excepción',
  resumeRule: 'Reanudar excepción',
  removeRule: 'Eliminar excepción',
};

/** Text of the secondary button of the review: only the forms have something to edit. */
export function reviewBackLabel(kind: PricingChangeKind): string {
  return kind === 'general' || kind === 'newRule' || kind === 'ruleChange'
    ? 'Regresar y editar'
    : 'Regresar';
}

/** Toasts that confirm a saved change, by the change. */
export const pricingSavedLabels: Readonly<Record<PricingChangeKind, string>> = {
  general: 'Guardaste la ganancia general.',
  newRule: 'Creaste la excepción.',
  ruleChange: 'Guardaste la excepción.',
  pauseRule: 'Pausaste la excepción.',
  resumeRule: 'Reanudaste la excepción.',
  removeRule: 'Eliminaste la excepción.',
};

/** Texts of deleting a paused exception, which changes no price and only asks for confirmation. */
export const pausedRemovalTexts = {
  title: 'Eliminar excepción',
  confirm: 'Eliminar',
  done: 'Eliminaste la excepción.',
} as const;

/** Question of deleting a paused exception, naming it. */
export function pausedRemovalMessage(targetName: string): string {
  return `La excepción de ${targetName} está pausada, así que ningún precio cambia. No se puede deshacer.`;
}

/** Texts of the example perfume of the first step of an exception. */
export const exampleTexts = {
  loading: 'Calculando el precio nuevo.',
  unknown: 'Completa los datos para verlo.',
  noProducts: 'Esta marca no tiene perfumes para mostrar un ejemplo.',
} as const;

/** Help under "Mostrar como oferta": what it does, or why it cannot be ticked. */
export const offerHints = {
  available:
    'Tus clientas verán el precio normal tachado y la etiqueta “Oferta”. Solo aplica si el nuevo precio es más bajo.',
  unavailable: 'Disponible cuando el nuevo precio sea más bajo que el normal.',
} as const;

/** Heading of the first step, creating or editing. */
export const exceptionFormTitles = {
  create: 'Nueva excepción',
  edit: 'Editar excepción',
} as const;

/** Names of the actions of the menu of an exception. */
export const exceptionMenuLabels = {
  edit: 'Editar',
  pause: 'Pausar',
  resume: 'Reanudar',
  remove: 'Eliminar',
} as const;

/** Accessible name of the menu of an exception, naming it. */
export function exceptionMenuLabel(targetName: string): string {
  return `Acciones de la excepción de ${targetName}`;
}

/** A line of an exception card that warns what it does to profit. */
export interface ImpactLine {
  /** Danger for money lost, warning for perfumes under the minimum profit. */
  readonly tone: 'loss' | 'low';
  /** What happens, such as "Pierdes $1,225 en este perfume". */
  readonly text: string;
}

const scheduledPrefix = 'Cuando empiece, ';

const lossLine = (rule: PricingRule, impact: NonNullable<PricingRule['impact']>): string => {
  const verb = impact.isScheduled ? `${scheduledPrefix}pierdes` : 'Pierdes';
  const where =
    rule.scope === 'Product'
      ? 'en este perfume'
      : `en ${countText(impact.lossCount, 'perfume', 'perfumes')}`;
  return `${verb} ${formatPrice(impact.totalLoss)} ${where}`;
};

const lowProfitLine = (rule: PricingRule, impact: NonNullable<PricingRule['impact']>): string => {
  const prefix = impact.isScheduled ? scheduledPrefix : '';
  if (rule.scope === 'Product') {
    return impact.isScheduled
      ? `${prefix}ganas menos del mínimo en este perfume`
      : 'Ganas menos del mínimo en este perfume';
  }
  const others = impact.lossCount > 0 ? ' más' : '';
  const count = countText(
    impact.lowProfitCount,
    `perfume${others} queda`,
    `perfumes${others} quedan`,
  );
  return `${prefix}${count} bajo la ganancia mínima`;
};

/**
 * What an exception does to profit, for its card: money lost first, then perfumes that earn under the minimum. Empty when
 * it loses nothing and keeps every perfume above the minimum, or when it is paused or expired.
 */
export function ruleImpactLines(rule: PricingRule): ImpactLine[] {
  const impact = rule.impact;
  if (!impact) {
    return [];
  }
  const lines: ImpactLine[] = [];
  if (impact.lossCount > 0) {
    lines.push({ tone: 'loss', text: lossLine(rule, impact) });
  }
  if (impact.lowProfitCount > 0) {
    lines.push({ tone: 'low', text: lowProfitLine(rule, impact) });
  }
  return lines;
}

/** Question asked before saving a change that sells perfumes below their cost. */
export const lossConfirmTexts = {
  title: '¿Vender con pérdida?',
  confirm: 'Sí, vender con pérdida',
  cancel: 'Revisar de nuevo',
} as const;

/** What the loss question says will happen: "1 perfume se vendería por debajo de su costo. Pierdes $275 en total." */
export function lossConfirmMessage(lossCount: number, totalLoss: number): string {
  const perfumes = countText(lossCount, 'perfume se vendería', 'perfumes se venderían');
  return `${perfumes} por debajo de su costo. Pierdes ${formatPrice(totalLoss)} en total.`;
}
