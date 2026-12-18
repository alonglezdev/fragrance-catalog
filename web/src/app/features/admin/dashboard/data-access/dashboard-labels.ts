import { SyncRun } from '../../../../core/api/api-models';
import { countText } from '../../../../shared/util/count-text';
import { formatPercentChange } from '../../../../shared/util/format-percent-change';
import { formatPrice } from '../../../../shared/util/format-price';

const storeTimeZone = 'America/Mexico_City';
const dayFormat = new Intl.DateTimeFormat('es-MX', {
  timeZone: storeTimeZone,
  day: 'numeric',
  month: 'short',
});
const dayAndTimeFormat = new Intl.DateTimeFormat('es-MX', {
  timeZone: storeTimeZone,
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const lastMomentOffset = 1;

const withoutAbbreviationDot = (text: string): string => text.replace('.', '');

/** A day in Mexico City time, short: "20 dic". */
export function shortDayText(instant: string): string {
  return withoutAbbreviationDot(dayFormat.format(new Date(instant)));
}

/** The last day an exception applies: the day before the midnight it stops at. */
export function lastDayText(endsAt: string): string {
  return shortDayText(new Date(new Date(endsAt).getTime() - lastMomentOffset).toISOString());
}

/** When an update started, short with its time: "17 dic, 04:00". */
export function runMomentText(run: Pick<SyncRun, 'startedAt'>): string {
  return withoutAbbreviationDot(dayAndTimeFormat.format(new Date(run.startedAt)));
}

/** A perfume with its bottle size, when known: "Khamrah EDP 100 ml". */
export function perfumeText(displayName: string, sizeMl: number | null): string {
  return sizeMl === null ? displayName : `${displayName} ${sizeMl} ml`;
}

/** Texts of the summary of the panel. */
export const dashboardLabels = {
  description: 'Lo que necesita tu atención hoy.',
  loading: 'Cargando el resumen',
  loadError: 'No pudimos cargar el resumen',
  retry: 'Reintentar',
  allClearTitle: 'Todo en orden',
  allClearDescription: 'Sin pérdidas, alertas ni excepciones por terminar.',
  lossTitle: (count: number) =>
    `${countText(count, 'perfume se vende', 'perfumes se venden')} con pérdida`,
  lossRow: (perfume: string, profit: number) =>
    `${perfume} · pierdes ${formatPrice(Math.abs(profit))}`,
  scheduledLossTitle: (count: number) =>
    `${countText(count, 'oferta programada va', 'ofertas programadas van')} a dar pérdida`,
  scheduledLossRow: (targetName: string, startsAt: string, lossCount: number) =>
    `${targetName} · empieza el ${shortDayText(startsAt)} · ${countText(lossCount, 'perfume con pérdida', 'perfumes con pérdida')}`,
  interruptedTitle: 'La última actualización se interrumpió',
  failedTitle: 'La última actualización falló',
  dailySyncOffTitle: 'La actualización diaria está apagada',
  endingTitle: (count: number, days: number) =>
    `${countText(count, 'excepción termina', 'excepciones terminan')} en los próximos ${days} días`,
  endingRow: (targetName: string, endsAt: string) =>
    `${targetName} · termina el ${lastDayText(endsAt)}`,
  alertsTitle: (count: number) => `${countText(count, 'alerta', 'alertas')} sin revisar`,
  costChangeRow: (perfume: string, changePercent: number) =>
    `${perfume} · costo ${formatPercentChange(changePercent)}`,
  lowProfitRow: (perfume: string, profit: number) => `${perfume} · ganancia ${formatPrice(profit)}`,
  more: (count: number) => `y ${count} más`,
  showInProducts: 'Ver en Productos',
  showInPricing: 'Ver en Precios',
  editException: 'Editar excepción',
  showDetail: 'Ver detalle',
  goToAlerts: 'Ir a Alertas',
  latestSync: 'Última actualización:',
  noSyncYet: 'Todavía no hay actualizaciones.',
  showSyncs: 'Ver actualizaciones',
  progressLabel: 'Avance de la actualización',
} as const;

/** The sync waiting in the queue, or the progress of the one running. */
export function currentSyncLabel(isQueued: boolean, percent: number): string {
  return isQueued ? 'Hay una actualización en cola.' : `Actualizando: ${percent} %`;
}
