import { targetPerfumeOf, targetText } from './rule-target';

describe('rule target', () => {
  it('names a perfume with its size and audience', () => {
    const target = {
      targetName: 'Eros EDT',
      targetSizeMl: 100,
      targetGender: 'Men',
      targetPieceCount: null,
    } as const;

    expect(targetPerfumeOf(target)).toEqual({
      displayName: 'Eros EDT',
      sizeMl: 100,
      gender: 'Men',
      pieceCount: null,
    });
    expect(targetText(target)).toBe('Eros EDT 100 ml Caballero');
  });

  it('names a brand by its name alone', () => {
    const target = {
      targetName: 'Versace',
      targetSizeMl: null,
      targetGender: null,
      targetPieceCount: null,
    };

    expect(targetPerfumeOf(target)).toBeNull();
    expect(targetText(target)).toBe('Versace');
  });
});
