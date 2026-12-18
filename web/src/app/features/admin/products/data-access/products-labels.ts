import {
  AdminProduct,
  AppliedRuleType,
  Gender,
  ProductBatchAction,
} from '../../../../core/api/api-models';
import { ProductStateFilter } from './product-filters';

const countFormat = new Intl.NumberFormat('es-MX');

/** Audiences offered in the gender filter, with their names, in the order they are shown. */
export const productGenderOptions: readonly { readonly value: Gender; readonly label: string }[] = [
  { value: 'Women', label: 'Dama' },
  { value: 'Men', label: 'Caballero' },
  { value: 'Unisex', label: 'Unisex' },
];

/** Choices of the "Mostrar" filter, by what the owner decided about each perfume. */
export const productStateOptions: readonly {
  readonly value: Exclude<ProductStateFilter, ''>;
  readonly label: string;
}[] = [
  { value: 'hidden', label: 'Ocultos' },
  { value: 'featured', label: 'Destacados' },
  { value: 'exception', label: 'Con excepción' },
];

/** Texts of the toasts that confirm hiding or featuring a perfume, and of undoing it. */
export const productToastLabels = {
  undo: 'Deshacer',
  undone: 'Listo, se deshizo el cambio.',
  hidden: (name: string) => `Ocultaste ${name} del catálogo.`,
  shown: (name: string) => `${name} vuelve a verse en el catálogo.`,
  featured: (name: string) => `Destacaste ${name}.`,
  unfeatured: (name: string) => `Quitaste ${name} de los destacados.`,
} as const;

/** How many perfumes match the filters, as "1 perfume" or "1,024 perfumes". */
export function productCountLabel(count: number): string {
  return perfumeCount(count);
}

/** What a screen reader adds after a profit that is a loss or under the minimum, which sighted users read from its color. */
export const profitNotes = { loss: 'con pérdida', low: 'baja' } as const;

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

const genderNames: Readonly<Record<Gender, string | null>> = {
  Women: 'Dama',
  Men: 'Caballero',
  Unisex: 'Unisex',
  Unspecified: null,
};

/** The perfume as customers read it, with its size so two bottles of the same perfume tell apart: "Khamrah EDP 100 ml". */
export function productTitle(product: AdminProduct): string {
  return product.sizeMl === null
    ? product.displayName
    : `${product.displayName} ${product.sizeMl} ml`;
}

/** Size and audience under the name, as "100 ml · Unisex", or an empty text when neither is known. */
export function productDetails(product: AdminProduct): string {
  return [product.sizeMl === null ? null : `${product.sizeMl} ml`, genderNames[product.gender]]
    .filter((part) => part !== null)
    .join(' · ');
}

/** Texts of the menu of actions of each perfume. */
export const productMenuLabels = {
  menu: (title: string) => `Acciones de ${title}`,
  hide: 'Ocultar del catálogo',
  show: 'Mostrar en el catálogo',
  feature: 'Destacar',
  unfeature: 'Quitar de destacados',
} as const;

/** Text of the button that shows the filters on a phone, with how many are in use. */
export function filterButtonLabel(count: number): string {
  return count === 0 ? 'Filtros' : `Filtros (${count})`;
}

const perfumeCount = (count: number): string =>
  count === 1 ? '1 perfume' : `${countFormat.format(count)} perfumes`;

/** Texts of the selection of several perfumes and of the actions on all of them. */
export const productBatchLabels = {
  selectMode: 'Seleccionar',
  endSelectMode: 'Terminar',
  selectedCount: (count: number) =>
    count === 1 ? '1 seleccionado' : `${countFormat.format(count)} seleccionados`,
  pickHint: 'Toca los perfumes que quieras cambiar.',
  clear: 'Quitar selección',
  selectPage: 'Seleccionar esta página',
  selectPageAria: 'Seleccionar los perfumes de esta página',
  select: (title: string) => `Seleccionar ${title}`,
  actions: {
    Hide: 'Ocultar',
    Show: 'Mostrar',
    Feature: 'Destacar',
    Unfeature: 'Quitar de destacados',
  } satisfies Readonly<Record<ProductBatchAction, string>>,
  confirmHideTitle: (count: number) => `¿Ocultar ${perfumeCount(count)} del catálogo?`,
  confirmHideMessage: 'Tus clientas dejarán de verlos. Puedes mostrarlos otra vez cuando quieras.',
  confirmHide: (count: number) => `Ocultar ${perfumeCount(count)}`,
} as const;

const batchDoneTexts: Readonly<Record<ProductBatchAction, (count: string) => string>> = {
  Hide: (count) => `Ocultaste ${count} del catálogo.`,
  Show: (count) => `${count} vuelven a verse en el catálogo.`,
  Feature: (count) => `Destacaste ${count}.`,
  Unfeature: (count) => `Quitaste ${count} de los destacados.`,
};

const batchAlreadyTexts: Readonly<Record<ProductBatchAction, (count: number) => string>> = {
  Hide: (count) => (count === 1 ? '1 ya estaba oculto.' : `${count} ya estaban ocultos.`),
  Show: (count) => (count === 1 ? '1 ya se veía.' : `${count} ya se veían.`),
  Feature: (count) => (count === 1 ? '1 ya estaba destacado.' : `${count} ya estaban destacados.`),
  Unfeature: (count) =>
    count === 1 ? '1 no estaba destacado.' : `${count} no estaban destacados.`,
};

/** What a batch changed, for its toast: "Ocultaste 12 perfumes del catálogo. 3 ya estaban ocultos." */
export function productBatchDoneText(
  action: ProductBatchAction,
  changedCount: number,
  unchangedCount: number,
): string {
  const done = changedCount === 0 ? null : batchDoneTexts[action](perfumeCount(changedCount));
  const already = unchangedCount === 0 ? null : batchAlreadyTexts[action](unchangedCount);
  return [done, already].filter((text) => text !== null).join(' ');
}
