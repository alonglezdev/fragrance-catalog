import { CatalogSort, Gender } from '../../../core/api/api-models';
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

/** Size of a bottle as customers read it, such as "100 ml", or empty when unknown. */
export function sizeLabel(sizeMl: number | null): string {
  return sizeMl === null ? '' : `${sizeMl} ml`;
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
