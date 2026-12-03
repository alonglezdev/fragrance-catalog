import { Pipe, PipeTransform } from '@angular/core';
import { formatPrice } from './format-price';

/** Shows an amount the way the whole site shows prices: Mexican pesos, cents only when there are any. */
@Pipe({ name: 'price' })
export class PricePipe implements PipeTransform {
  transform(amount: number | null | undefined): string {
    return amount === null || amount === undefined ? '' : formatPrice(amount);
  }
}
