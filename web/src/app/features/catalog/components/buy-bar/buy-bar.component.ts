import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { PricePipe } from '../../../../shared/util/price.pipe';
import { perfumePageTexts } from '../../data-access/catalog-labels';

/**
 * Bar fixed to the bottom of a phone with the price and "Lo quiero", so the order is always under the thumb once the
 * button of the page has scrolled away. Hidden from tablets up, where the button stays next to the photo. While hidden
 * it slides down and leaves the keyboard and screen readers.
 */
@Component({
  selector: 'app-buy-bar',
  imports: [ButtonComponent, PricePipe],
  templateUrl: './buy-bar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BuyBarComponent {
  /** Link that opens WhatsApp with the perfume already written. */
  readonly whatsAppUrl = input.required<string>();
  /** Price of the perfume. */
  readonly price = input.required<number>();
  /** Price before the store's offer, or null when there is none. */
  readonly compareAtPrice = input<number | null>(null);
  /** Whether the bar is on screen. */
  readonly isShown = input(false);

  protected readonly texts = perfumePageTexts;
  protected readonly inertAttribute = computed(() => (this.isShown() ? null : ''));
  protected readonly ariaHiddenAttribute = computed(() => (this.isShown() ? null : 'true'));
}
