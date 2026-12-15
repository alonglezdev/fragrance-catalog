import { Params } from '@angular/router';
import {
  catalogFilterOnValue,
  catalogFilterParams,
  catalogGenderValues,
} from '../../core/navigation/catalog-links';

/** A way into the listing that the header and the footer offer, already filtered. */
export interface CatalogCategory {
  /** Name the customer reads, such as "Dama". */
  readonly label: string;
  /** Filters of the listing it opens. */
  readonly queryParams: Params;
}

/** Ways into the listing by gender, offers and gift sets, in the order the header and the footer show them. */
export const catalogCategories: readonly CatalogCategory[] = [
  { label: 'Dama', queryParams: { [catalogFilterParams.gender]: catalogGenderValues.Women } },
  { label: 'Caballero', queryParams: { [catalogFilterParams.gender]: catalogGenderValues.Men } },
  { label: 'Unisex', queryParams: { [catalogFilterParams.gender]: catalogGenderValues.Unisex } },
  { label: 'Ofertas', queryParams: { [catalogFilterParams.onSale]: catalogFilterOnValue } },
  { label: 'Estuches', queryParams: { [catalogFilterParams.giftSet]: catalogFilterOnValue } },
];

/** Most popular brands the footer lists; the rest are one search away. */
export const footerBrandCount = 6;

/** Texts of the header of the catalog. */
export const headerTexts = {
  categoriesName: 'Categorías',
  brandsLink: 'Marcas',
  searchLabel: 'Buscar perfumes',
  searchPlaceholder: 'Buscar perfume o marca',
  searchButton: 'Buscar',
  whatsAppName: 'Escríbenos por WhatsApp (abre en otra pestaña)',
  whatsAppLabel: 'WhatsApp',
  skipToContent: 'Saltar al contenido',
  homeFallbackName: 'Inicio',
} as const;

/** Texts of the footer of the catalog. Every claim here is confirmed by the store: no invented promises. */
export const footerTexts = {
  tagline: 'Perfumes originales a buen precio, con atención personal.',
  socialName: 'Redes de la tienda',
  categoriesTitle: 'Categorías',
  categoriesName: 'Categorías del sitio',
  brandsTitle: 'Marcas populares',
  allBrands: 'Ver todas las marcas',
  contactTitle: 'Compra y contacto',
  whatsAppPrefix: 'WhatsApp',
  localDelivery: 'Entrega local en Guadalajara',
  nationwideShipping: 'Envíos a todo México',
  payment: 'Pago por transferencia o efectivo',
} as const;

const opensInNewTab = '(abre en otra pestaña)';

/** Accessible name of a link to a profile of the store, as "Instagram de Noreli (abre en otra pestaña)". */
export function socialLinkName(network: string, storeName: string): string {
  return `${network} de ${storeName} ${opensInNewTab}`;
}

/** Accessible name of the WhatsApp number in the contact column, which reads the number aloud. */
export function whatsAppNumberLinkName(number: string): string {
  return `WhatsApp ${number} ${opensInNewTab}`;
}

/** Line under the footer with the year and the name of the store, as "© 2026 Noreli". */
export function copyrightLine(year: number, storeName: string): string {
  return `© ${year} ${storeName}`;
}
