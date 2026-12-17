import { AdminProduct, AppliedRuleType, Gender } from '../../../../core/api/api-models';

const countFormat = new Intl.NumberFormat('es-MX');

/** Audiences offered in the gender filter, with their names, in the order they are shown. */
export const productGenderOptions: readonly { readonly value: Gender; readonly label: string }[] = [
  { value: 'Women', label: 'Dama' },
  { value: 'Men', label: 'Caballero' },
  { value: 'Unisex', label: 'Unisex' },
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
  return count === 1 ? '1 perfume' : `${countFormat.format(count)} perfumes`;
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
