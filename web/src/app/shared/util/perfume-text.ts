/** Who a perfume is for, as the API names it. */
export type PerfumeGender = 'Women' | 'Men' | 'Unisex' | 'Unspecified';

/** What the panel shows to tell a perfume apart: the name customers see, its bottle size and its audience. */
export interface PerfumeIdentity {
  /** Name customers see, without size or audience. */
  readonly displayName: string;
  /** Bottle size, or null when unknown. */
  readonly sizeMl: number | null;
  /** Audience of the perfume. */
  readonly gender: PerfumeGender;
}

const genderNames: Readonly<Record<PerfumeGender, string | null>> = {
  Women: 'Dama',
  Men: 'Caballero',
  Unisex: 'Unisex',
  Unspecified: null,
};

const detailParts = ({ sizeMl, gender }: Pick<PerfumeIdentity, 'sizeMl' | 'gender'>): string[] =>
  [sizeMl === null ? null : `${sizeMl} ml`, genderNames[gender]].filter((part) => part !== null);

/** Size and audience, as "80 ml · Dama", or an empty text when neither is known. */
export function perfumeDetails(perfume: Pick<PerfumeIdentity, 'sizeMl' | 'gender'>): string {
  return detailParts(perfume).join(' · ');
}

/** A perfume in one line, for notices and accessible names: "Khamrah EDP 100 ml Unisex". */
export function perfumeText(perfume: PerfumeIdentity): string {
  return [perfume.displayName, ...detailParts(perfume)].join(' ');
}
