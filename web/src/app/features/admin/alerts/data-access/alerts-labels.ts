import { countText } from '../../../../shared/util/count-text';
import { formatPrice } from '../../../../shared/util/format-price';
import { dayText } from '../../../../shared/util/panel-dates';

/** Texts of the alerts page that the code puts together. */
export const alertsLabels = {
  markReviewed: 'Ya lo revisé',
  markAllReviewed: 'Marcar todas como revisadas',
  reviewedSection: (count: number) => `Revisadas (${count})`,
  reviewedBy: (name: string, reviewedAt: string) =>
    `Revisada por ${name}, ${dayText(new Date(reviewedAt))}`,
  reviewedOne: 'Alerta marcada como revisada.',
  undo: 'Deshacer',
  undone: 'Listo, la alerta vuelve a estar sin revisar.',
  undoneMany: (count: number) =>
    `Listo, ${countText(count, 'alerta vuelve', 'alertas vuelven')} a estar sin revisar.`,
  reviewedMany: (count: number) =>
    `${countText(count, 'alerta marcada', 'alertas marcadas')} como revisadas.`,
  pendingCount: (count: number) =>
    count === 0
      ? 'Sin alertas por revisar'
      : `${countText(count, 'alerta', 'alertas')} sin revisar`,
  perfume: 'Perfume',
  cost: 'Costo',
  price: 'Precio',
  profit: 'Ganancia',
  costChange: (previousCost: number, cost: number) =>
    `${formatPrice(previousCost)} a ${formatPrice(cost)}`,
  profitText: (profit: number) =>
    `${profit < 0 ? 'Pierdes' : 'Ganas'} ${formatPrice(Math.abs(profit))}`,
  brandGroup: (brandName: string, count: number) =>
    `Excepción de ${brandName}: ${countText(count, 'perfume', 'perfumes')}`,
  showMore: (count: number) => `Ver ${count} más`,
  allLossesReviewed: 'Ya revisaste todos los perfumes con pérdida.',
  lowProfitNote: (minProfit: number) => `menos de ${formatPrice(minProfit)}`,
  costChangeNote: (percent: number) => `más de ${percent}% en la última actualización`,
  lowProfitEmpty: 'Todos los perfumes dejan la ganancia mínima.',
  costChangeEmpty: 'Ningún costo cambió de más en la última actualización.',
  allLowProfitReviewed: 'Ya revisaste todas las alertas de ganancia baja.',
  allCostChangesReviewed: 'Ya revisaste todos los cambios de costo.',
} as const;
