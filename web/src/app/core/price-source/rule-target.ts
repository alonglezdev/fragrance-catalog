import { PricingRule } from '../api/api-models';
import { PerfumeIdentity, perfumeText } from '../../shared/util/perfume-text';

/** What an exception covers, as the API names it: a brand by its name, or a perfume with its size, audience and pieces. */
export type RuleTarget = Pick<
  PricingRule,
  'targetName' | 'targetSizeMl' | 'targetGender' | 'targetPieceCount'
>;

/** The perfume an exception covers, or null when it covers a brand. */
export function targetPerfumeOf(target: RuleTarget): PerfumeIdentity | null {
  return target.targetGender === null
    ? null
    : {
        displayName: target.targetName,
        sizeMl: target.targetSizeMl,
        gender: target.targetGender,
        pieceCount: target.targetPieceCount,
      };
}

/** What an exception covers in one line: "Lattafa" or "Khamrah EDP 100 ml Unisex". */
export function targetText(target: RuleTarget): string {
  const perfume = targetPerfumeOf(target);
  return perfume ? perfumeText(perfume) : target.targetName;
}
