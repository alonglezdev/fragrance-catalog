import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { AdminProduct, PricingRule } from '../../../../../core/api/api-models';
import { CardComponent } from '../../../../../shared/ui/card/card.component';
import { PricePipe } from '../../../../../shared/util/price.pipe';
import { perfumeText } from '../../../../../shared/util/perfume-text';
import { profitTextClasses, profitTone } from '../../../../../shared/util/profit-tone';
import { perfumeChoices, ruleUsedText, targetSearchTexts } from '../../data-access/pricing-labels';
import { SearchTarget, TargetSearchComponent } from '../target-search/target-search.component';

/**
 * "Prueba con un perfume": finds a perfume and shows what it costs, what it sells for, the profit and the rule that set
 * the price. Every number comes from the API's product list; nothing is calculated here.
 */
@Component({
  selector: 'app-price-tester',
  imports: [CardComponent, PricePipe, TargetSearchComponent],
  templateUrl: './price-tester.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriceTesterComponent {
  /** Every perfume with its cost, price, profit and the rule that sets it. */
  readonly products = input.required<readonly AdminProduct[]>();
  /** Exceptions, to describe the rule that set a price. */
  readonly rules = input.required<readonly PricingRule[]>();

  protected readonly searchTexts = targetSearchTexts.Product;
  private readonly chosenId = signal<string | null>(null);
  protected readonly targets = computed<SearchTarget[]>(() => perfumeChoices(this.products()));
  protected readonly product = computed(
    () => this.products().find((product) => product.id === this.chosenId()) ?? null,
  );
  protected readonly productName = computed(() => {
    const product = this.product();
    return product ? perfumeText(product.displayName, product.sizeMl) : '';
  });
  protected readonly ruleUsed = computed(() => {
    const product = this.product();
    return product ? ruleUsedText(product, this.rules()) : '';
  });
  protected readonly profitClasses = computed(() => {
    const product = this.product();
    const tone = product ? profitTone(product.profit, product.isLowProfit) : 'healthy';
    return `text-body font-semibold tabular-nums ${profitTextClasses[tone]}`;
  });

  protected choose(target: SearchTarget): void {
    this.chosenId.set(target.id);
  }
}
