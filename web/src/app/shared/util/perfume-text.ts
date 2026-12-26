/** A perfume as the panel names it, with its bottle size when known: "Khamrah EDP 100 ml". */
export function perfumeText(displayName: string, sizeMl: number | null): string {
  return sizeMl === null ? displayName : `${displayName} ${sizeMl} ml`;
}
