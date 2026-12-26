/** Who a perfume is for, as the API names it. */
export type PerfumeGender = 'Women' | 'Men' | 'Unisex' | 'Unspecified';

/** What the panel shows to tell a perfume apart: the name customers see, its size, its audience and its pieces. */
export interface PerfumeIdentity {
  /** Name customers see, without size or audience. */
  readonly displayName: string;
  /** Bottle size, or null when unknown. */
  readonly sizeMl: number | null;
  /** Audience of the perfume. */
  readonly gender: PerfumeGender;
  /** Pieces of a gift set, or null when it is a single bottle. */
  readonly pieceCount: number | null;
}

const genderNames: Readonly<Record<PerfumeGender, string | null>> = {
  Women: 'Dama',
  Men: 'Caballero',
  Unisex: 'Unisex',
  Unspecified: null,
};

/** Size and audience, each on its own column of the line under the name; whatever is unknown is left out. */
export function perfumeColumns({
  sizeMl,
  gender,
}: Pick<PerfumeIdentity, 'sizeMl' | 'gender'>): string[] {
  return [sizeMl === null ? null : `${sizeMl} ml`, genderNames[gender]].filter(
    (column) => column !== null,
  );
}

/** How a gift set says how much it holds: "Estuche de 3 piezas" or "Estuche de 1 pieza". */
export function giftSetText(pieceCount: number): string {
  return pieceCount === 1 ? 'Estuche de 1 pieza' : `Estuche de ${pieceCount} piezas`;
}

/**
 * A perfume in one line, for notices and accessible names: "Khamrah EDP 100 ml Unisex", or "Society EDP 100 ml
 * Caballero, estuche de 3 piezas", because two gift sets may differ only in their pieces.
 */
export function perfumeText(perfume: PerfumeIdentity): string {
  const line = [perfume.displayName, ...perfumeColumns(perfume)].join(' ');
  return perfume.pieceCount === null
    ? line
    : `${line}, ${giftSetText(perfume.pieceCount).toLowerCase()}`;
}
