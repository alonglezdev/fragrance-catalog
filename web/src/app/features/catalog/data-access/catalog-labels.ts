import { CatalogSort, Gender } from '../../../core/api/api-models';
import { formatPrice } from '../../../shared/util/format-price';
import { GenderFilter, ListingFilters } from './listing-filters';

/** How each gender is named to customers. */
export const genderLabels: Readonly<Record<Gender, string>> = {
  Women: 'Dama',
  Men: 'Caballero',
  Unisex: 'Unisex',
  Unspecified: '',
};

/** Genders offered as filters and shortcuts, in the order they are shown. */
export const genderFilters: readonly GenderFilter[] = ['Women', 'Men', 'Unisex'];

/** Accessible name of the order control, so screen readers do not take it for a price filter. */
export const sortFieldLabel = 'Ordenar por';

/** How each order of the listing is named to customers. */
export const sortLabels: Readonly<Record<CatalogSort, string>> = {
  Name: 'Nombre',
  PriceAscending: 'Precio, menor a mayor',
  PriceDescending: 'Precio, mayor a menor',
};

/** Chosen order as the closed control shows it, such as "Ordenar: Nombre", so it reads as an order and not a filter. */
export function chosenSortLabel(sort: CatalogSort): string {
  return `Ordenar: ${sortLabels[sort]}`;
}

/** Name of the filter that leaves only perfumes on sale. */
export const saleOnlyLabel = 'Solo en oferta';

/** Name of the filter that leaves only gift sets, several pieces sold together. */
export const giftSetOnlyLabel = 'Solo estuches';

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

/** Error of a price range whose lowest price is above the highest one. */
export const invertedPricesMessage = 'El precio "Desde" no puede ser mayor que "Hasta".';

/** Size of a bottle as customers read it, such as "100 ml", or empty when unknown. */
export function sizeLabel(sizeMl: number | null): string {
  return sizeMl === null ? '' : `${sizeMl} ml`;
}

/** How a gift set is named instead of a size, as "Estuche de 3 piezas" or "Estuche de 1 pieza". */
export function giftSetLabel(pieceCount: number): string {
  return pieceCount === 1 ? 'Estuche de 1 pieza' : `Estuche de ${pieceCount} piezas`;
}

/**
 * Brand and a name of a perfume, with the brand first only when the name does not already start with it. The page and
 * shared links use it with the clean name as their title, and with the full name of the supplier at the start of their
 * description, so no word a customer could search for is lost.
 */
export function perfumePageTitle(brandName: string, name: string): string {
  return name.toLocaleLowerCase('es-MX').startsWith(brandName.toLocaleLowerCase('es-MX'))
    ? name
    : `${brandName} ${name}`;
}

/** What a card or a perfume page needs to say who a perfume is for and how much it holds. */
export interface PerfumeFacts {
  readonly gender: Gender;
  readonly sizeMl: number | null;
  readonly isGiftSet: boolean;
  readonly pieceCount: number | null;
}

/**
 * Who a perfume is for and its size, as "Caballero · 100 ml", leaving out whichever is unknown. A gift set shows its
 * pieces instead, as "Dama · Estuche de 3 piezas", because its size describes only one of them.
 */
export function perfumeFactsLabel(perfume: PerfumeFacts): string {
  const amount =
    perfume.isGiftSet && perfume.pieceCount !== null
      ? giftSetLabel(perfume.pieceCount)
      : sizeLabel(perfume.sizeMl);
  return [genderLabels[perfume.gender], amount].filter(Boolean).join(' · ');
}

/** Texts of the page of one perfume. */
export const perfumePageTexts = {
  backToListing: 'Volver a los perfumes',
  allPerfumes: 'Ver todos los perfumes',
  whatsAppHint: 'Te atendemos por WhatsApp',
  buyButtonName: 'Lo quiero (abre WhatsApp en otra pestaña)',
  includedTitle: 'Incluye',
  notesTitle: 'Notas olfativas',
  familyLabel: 'Familia olfativa',
  topNotesLabel: 'Salida',
  heartNotesLabel: 'Corazón',
  baseNotesLabel: 'Fondo',
  descriptionTitle: 'Descripción',
  relatedTitle: 'También te puede gustar',
  previousPrice: 'Precio anterior',
  photosRegion: 'Fotos del perfume',
  noPhoto: 'Sin foto',
} as const;

/** Facts the store can claim, as PRODUCT.md confirms them; nothing beyond these is promised to the customer. */
export const storeFacts = {
  originals: 'Originales garantizados',
  nationwideShipping: 'Envíos a todo México',
  localDelivery: 'Entrega en Guadalajara',
  payment: 'Pago por transferencia o efectivo',
} as const;

/** What the store promises on every perfume page, next to the button that starts the order. */
export const storePromises: readonly string[] = [
  storeFacts.originals,
  storeFacts.nationwideShipping,
  storeFacts.localDelivery,
  storeFacts.payment,
];

/** Link to every perfume of a brand, as "Ver más de Lattafa". */
export function moreOfBrandLabel(brandName: string): string {
  return `Ver más de ${brandName}`;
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
  brandsTitle: 'Marcas',
  brandsDescription: 'Todas las marcas de perfumes del catálogo, de la A a la Z.',
  listingTitle: 'Perfumes',
  listingDescription:
    'Busca y filtra perfumes por marca, género y precio. Elige el tuyo y pídelo en un mensaje.',
  orderInvitation: 'Elige el tuyo y pídelo en un mensaje.',
  notFoundTitle: 'Página no encontrada',
  pageNotFoundDescription: 'La página que buscas no existe.',
  productNotFoundDescription: 'Este perfume no está disponible.',
} as const;

/** Texts of the home page sections. */
export const homeTexts = {
  heading: 'Perfumes originales para dama, caballero y unisex',
  howToBuy: 'Pídelo por WhatsApp y te atiende una persona.',
  genderShortcuts: 'Perfumes por género',
  offersTitle: 'Ofertas',
  allOffers: 'Ver todas las ofertas',
  featuredTitle: 'Destacados',
  newArrivalsTitle: 'Recién llegados',
  catalogTitle: 'Explora el catálogo',
  popularBrandsTitle: 'Marcas populares',
  allBrands: 'Ver todas las marcas',
  shelfErrorTitle: 'No pudimos cargar estos perfumes',
  brandsErrorTitle: 'No pudimos cargar las marcas',
  noBrandsTitle: 'Todavía no hay marcas',
  noBrandsHint: 'Cuando haya perfumes disponibles, sus marcas aparecerán aquí.',
  seeAllPerfumes: 'Ver todos los perfumes',
  letterIndex: 'Marcas por letra',
  otherInitialLabel: 'Marcas que empiezan con un número o un signo',
  connectionHint: 'Revisa tu conexión e inténtalo de nuevo.',
  serverHint: 'Tuvimos un problema de nuestro lado. Inténtalo de nuevo en un momento.',
  retry: 'Reintentar',
  contactTitle: '¿Buscas algo que no ves?',
  contactButton: 'Escríbenos por WhatsApp',
  contactButtonName: 'Escríbenos por WhatsApp (abre en otra pestaña)',
} as const;

/** Facts the home page states under its heading, shorter than those of a perfume page so the strip stays short. */
export const homeFacts: readonly string[] = [
  storeFacts.originals,
  storeFacts.nationwideShipping,
  storeFacts.payment,
];

/** Hint under an error that loaded nothing: blames the connection only when the request never reached the store. */
export function loadErrorHint(isConnectionFailure: boolean): string {
  return isConnectionFailure ? homeTexts.connectionHint : homeTexts.serverHint;
}

/** Link to the whole catalog under a row of perfumes, as "Ver los 973 perfumes". */
export function allPerfumesLabel(count: number): string {
  return count === 1 ? 'Ver el perfume' : `Ver los ${countFormat.format(count)} perfumes`;
}

/** How many perfumes the listing found, as "1 perfume" or "1,024 perfumes". */
export function perfumeCountLabel(count: number): string {
  return count === 1 ? '1 perfume' : `${countFormat.format(count)} perfumes`;
}

/** Button that closes the filters to see what they found, as "Ver 39 perfumes"; without a count while it is unknown. */
export function showResultsLabel(count: number | null): string {
  return count === null ? 'Ver perfumes' : `Ver ${perfumeCountLabel(count)}`;
}

const genderTitles: Readonly<Record<GenderFilter, string>> = {
  Women: 'para dama',
  Men: 'para caballero',
  Unisex: 'unisex',
};

const maximumSearchLength = 60;

const shortSearch = (search: string): string =>
  search.length <= maximumSearchLength
    ? search
    : `${search.slice(0, maximumSearchLength).trimEnd()}…`;

const listingSubject = (filters: ListingFilters, brandName: string | null): string =>
  [
    catalogPageTexts.listingTitle,
    brandName,
    filters.gender ? genderTitles[filters.gender] : null,
    filters.isGiftSetOnly ? 'en estuche' : null,
    filters.isOnSaleOnly ? 'en oferta' : null,
  ]
    .filter(Boolean)
    .join(' ');

/** Title of the listing by what it shows, as "Perfumes Lattafa para caballero" or "Perfumes: “khamrah”". */
export function listingTitle(filters: ListingFilters, brandName: string | null): string {
  const subject = listingSubject(filters, brandName);
  return filters.search ? `${subject}: “${shortSearch(filters.search)}”` : subject;
}

/** Summary of the listing by what it shows, for search engines and the preview of a shared link. */
export function listingDescription(filters: ListingFilters, brandName: string | null): string {
  const subject = listingSubject(filters, brandName);
  if (filters.search) {
    return `${subject} que coinciden con “${shortSearch(filters.search)}”. ${catalogPageTexts.orderInvitation}`;
  }
  return subject === catalogPageTexts.listingTitle
    ? catalogPageTexts.listingDescription
    : `${subject}, con precios claros. ${catalogPageTexts.orderInvitation}`;
}
