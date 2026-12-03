import { formatPrice } from '../../../../shared/util/format-price';
import { examplePerfume } from './settings-limits';

/** The message a customer would send about the example perfume, with every placeholder replaced. */
export function exampleWhatsAppMessage(template: string): string {
  return template
    .replaceAll('{product}', examplePerfume.product)
    .replaceAll('{brand}', examplePerfume.brand)
    .replaceAll('{size}', examplePerfume.size)
    .replaceAll('{price}', formatPrice(examplePerfume.price));
}
