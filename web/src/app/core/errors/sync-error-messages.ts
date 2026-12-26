import { SyncErrorKind, SyncFailureReason, SyncRun, SyncRunError } from '../api/api-models';
import { countText, formatCount } from '../../shared/util/count-text';

/** The part of a run that explains how far it got before failing. */
export type SyncRunProgress = Pick<
  SyncRun,
  'failureReason' | 'processedProductCount' | 'totalProductCount' | 'errorCount'
>;

/** Why a sync failed, in a sentence, and what the administrator can do about it. */
export interface SyncFailureExplanation {
  /** What happened and how far the sync got. */
  readonly summary: string;
  /** What to do next. */
  readonly nextStep: string;
}

const retryStep = 'Vuelve a intentarlo con “Actualizar ahora”.';
const laterStep =
  'Suele ser una falla pasajera del catálogo de origen. Vuelve a intentarlo más tarde con “Actualizar ahora”.';
const tooManyFailuresStep =
  'Suele ser una falla pasajera del catálogo de origen. Vuelve a intentarlo con “Actualizar ahora”; si se repite con los mismos perfumes, revisa la lista de abajo.';
const nothingChanged = 'No cambió ningún precio ni perfume.';

/** What went wrong in each error of a sync, said for the administrator instead of the technical message of the API. */
export const syncErrorMessages: Readonly<Record<SyncErrorKind, string>> = {
  Unknown: 'No guardamos el detalle de este error.',
  SitemapUnreadable: 'No pudimos leer la lista de perfumes del catálogo de origen.',
  CatalogEmpty: 'El catálogo de origen no tenía ningún perfume.',
  ProductPageUnavailable: 'La página de este perfume no respondió en el catálogo de origen.',
  ProductPageUnreadable:
    'A la página de este perfume le faltan datos, como el precio o la marca, así que no lo actualizamos.',
  ProductRejected: 'Los datos de este perfume no son válidos, así que no lo actualizamos.',
  Interrupted:
    'La actualización se interrumpió antes de terminar, por ejemplo por un reinicio del servidor.',
  Cancelled: 'La actualización se canceló antes de terminar.',
  Unexpected: 'Un error inesperado detuvo la actualización.',
};

const isAboutPerfume: Readonly<Record<Exclude<SyncErrorKind, 'Unknown'>, boolean>> = {
  SitemapUnreadable: false,
  CatalogEmpty: false,
  ProductPageUnavailable: true,
  ProductPageUnreadable: true,
  ProductRejected: true,
  Interrupted: false,
  Cancelled: false,
  Unexpected: false,
};

const supplierPagePrefix = 'http';

/**
 * Whether an error belongs to one perfume rather than to the whole sync. The cause of the whole sync is already told by
 * {@link explainSyncFailure}, so the list and the count of errors leave it out. An error saved before errors had a kind
 * belongs to a perfume when it points to a supplier page.
 */
export function isPerfumeError(error: Pick<SyncRunError, 'kind' | 'url'>): boolean {
  return error.kind === 'Unknown'
    ? error.url.startsWith(supplierPagePrefix)
    : isAboutPerfume[error.kind];
}

const reviewedText = (run: SyncRunProgress): string =>
  run.totalProductCount === null
    ? 'No alcanzó a leer la lista de perfumes'
    : `Revisó ${formatCount(run.processedProductCount)} de ${countText(run.totalProductCount, 'perfume', 'perfumes')}`;

const failedOfText = (run: SyncRunProgress): string =>
  `Fallaron ${formatCount(run.errorCount)} de ${countText(run.totalProductCount ?? run.errorCount, 'perfume', 'perfumes')}`;

const summaries: Readonly<Record<SyncFailureReason, (run: SyncRunProgress) => string>> = {
  Unknown: (run) => `${reviewedText(run)}.`,
  SitemapUnreadable: () => 'No pudo leer la lista de perfumes del catálogo de origen.',
  CatalogEmpty: () => 'El catálogo de origen llegó sin perfumes.',
  TooManyFailedPages: (run) => `${failedOfText(run)}, más de lo permitido.`,
  Interrupted: (run) => `${reviewedText(run)}.`,
  Cancelled: (run) => `${reviewedText(run)}.`,
  Unexpected: (run) => `Un error inesperado la detuvo. ${reviewedText(run)}.`,
};

const nextSteps: Readonly<Record<SyncFailureReason, string>> = {
  Unknown: retryStep,
  SitemapUnreadable: laterStep,
  CatalogEmpty: laterStep,
  TooManyFailedPages: tooManyFailuresStep,
  Interrupted: retryStep,
  Cancelled: retryStep,
  Unexpected: retryStep,
};

const failureLines: Readonly<Record<SyncFailureReason, (run: SyncRunProgress) => string[]>> = {
  Unknown: (run) => [reviewedText(run)],
  SitemapUnreadable: () => ['No pudo leer la lista de perfumes'],
  CatalogEmpty: () => ['El catálogo de origen llegó sin perfumes'],
  TooManyFailedPages: (run) => [failedOfText(run)],
  Interrupted: (run) => [reviewedText(run)],
  Cancelled: (run) => [reviewedText(run)],
  Unexpected: (run) => ['Error inesperado', reviewedText(run)],
};

const reasonOf = (run: SyncRunProgress): SyncFailureReason => run.failureReason ?? 'Unknown';

/** Why a failed sync stopped, how far it got, that nothing changed, and what to do next. */
export function explainSyncFailure(run: SyncRunProgress): SyncFailureExplanation {
  const reason = reasonOf(run);
  return {
    summary: `${summaries[reason](run)} ${nothingChanged}`,
    nextStep: nextSteps[reason],
  };
}

/**
 * How far a failed sync got and what stopped it, one short line each. How it ended is not repeated, because the panel
 * always says it beside these lines ("Interrumpida").
 */
export function syncFailureLines(run: SyncRunProgress): readonly string[] {
  return failureLines[reasonOf(run)](run);
}
