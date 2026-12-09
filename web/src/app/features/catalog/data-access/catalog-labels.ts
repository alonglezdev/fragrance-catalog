import { CatalogSort, Gender } from '../../../core/api/api-models';
import { formatPrice } from '../../../shared/util/format-price';
import { GenderFilter } from './listing-filters';

/** How each gender is named to customers. */
export const genderLabels: Readonly<Record<Gender, string>> = {
  Women: 'Dama',
  Men: 'Caballero',
  Unisex: 'Unisex',
  Unspecified: '',
};

/** Genders offered as filters and shortcuts, in the order they are shown. */
export const genderFilters: readonly GenderFilter[] = ['Women', 'Men', 'Unisex'];

/** How each order of the listing is named to customers. */
export const sortLabels: Readonly<Record<CatalogSort, string>> = {
  Name: 'Nombre',
  PriceAscending: 'Precio: menor a mayor',
  PriceDescending: 'Precio: mayor a menor',
};

/** Name of the filter that leaves only perfumes on sale. */
export const saleOnlyLabel = 'Solo en oferta';

/** Lowest price the customer accepts, as "Desde $500". */
export function minPriceLabel(price: number): string {
  return `Desde ${formatPrice(price)}`;
}

/** Highest price the customer accepts, as "Hasta $1,500". */
export function maxPriceLabel(price: number): string {
  return `Hasta ${formatPrice(price)}`;
}

/** How many filters are applied, as "1 activo" or "3 activos", read after the name of the filters button. */
export function activeFilterCountLabel(count: number): string {
  return count === 1 ? '1 activo' : `${count} activos`;
}

/** Size of a bottle as customers read it, such as "100 ml", or empty when unknown. */
export function sizeLabel(sizeMl: number | null): string {
  return sizeMl === null ? '' : `${sizeMl} ml`;
}

/** Who a perfume is for and its size, as "Caballero · 100 ml", leaving out whichever is unknown. */
export function genderAndSizeLabel(gender: Gender, sizeMl: number | null): string {
  return [genderLabels[gender], sizeLabel(sizeMl)].filter(Boolean).join(' · ');
}

/** Alternative text of a perfume photo: brand and name, plus its position when there are several. */
export function photoAlt(
  brandName: string,
  name: string,
  position?: number,
  total?: number,
): string {
  const subject = `${brandName} ${name}`;
  return position !== undefined && total !== undefined && total > 1
    ? `${subject}, foto ${position} de ${total}`
    : subject;
}

const countFormat = new Intl.NumberFormat('es-MX');

/** Titles and descriptions of the public pages, for the page itself and for search engines. */
export const catalogPageTexts = {
  homeTitle: 'Perfumes para dama, caballero y unisex',
  homeDescription:
    'Perfumes para dama, caballero y unisex de las mejores marcas, con precios claros.',
  homeHeroFallbackTitle: 'Perfumes',
  listingTitle: 'Perfumes',
  listingDescription:
    'Busca y filtra perfumes por marca, género y precio. Elige el tuyo y pídelo en un mensaje.',
  notFoundTitle: 'Página no encontrada',
  pageNotFoundDescription: 'La página que buscas no existe.',
  productNotFoundDescription: 'Este perfume no está disponible.',
} as const;

/** How many perfumes the listing found, as "1 perfume" or "1,024 perfumes". */
export function perfumeCountLabel(count: number): string {
  return count === 1 ? '1 perfume' : `${countFormat.format(count)} perfumes`;
}

/** Button that closes the filters to see what they found, as "Ver 39 perfumes"; without a count while it is unknown. */
export function showResultsLabel(count: number | null): string {
  return count === null ? 'Ver perfumes' : `Ver ${perfumeCountLabel(count)}`;
}
