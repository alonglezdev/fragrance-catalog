/** Lower case without accents and outer spaces, so a search for "lancome" finds "Lancôme". */
export function searchableText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}
