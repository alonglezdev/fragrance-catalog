import { formatPrice } from '../../../../shared/util/format-price';
import { examplePerfume } from './settings-limits';

const placeholderValues: Readonly<Record<string, string>> = {
  perfume: examplePerfume.product,
  marca: examplePerfume.brand,
  tamaño: examplePerfume.size,
  precio: formatPrice(examplePerfume.price),
  product: examplePerfume.product,
  brand: examplePerfume.brand,
  size: examplePerfume.size,
  price: formatPrice(examplePerfume.price),
};

const placeholderPattern = /\{([^{}]+)\}/g;

/**
 * The message a customer would send about the example perfume, with every placeholder replaced. It still reads the
 * English placeholders the API accepts, and leaves an unknown one as written, which the API will reject.
 */
export function exampleWhatsAppMessage(template: string): string {
  return template.replace(
    placeholderPattern,
    (written, name: string) => placeholderValues[name] ?? written,
  );
}
