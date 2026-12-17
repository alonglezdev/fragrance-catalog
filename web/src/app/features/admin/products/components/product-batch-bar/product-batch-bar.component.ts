import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ProductBatchAction } from '../../../../../core/api/api-models';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { MenuComponent, MenuItem } from '../../../../../shared/ui/menu/menu.component';
import { productBatchLabels } from '../../data-access/products-labels';

const batchActions: readonly ProductBatchAction[] = ['Hide', 'Show', 'Feature', 'Unfeature'];

const isBatchAction = (value: string): value is ProductBatchAction =>
  batchActions.some((action) => action === value);

/**
 * Bar that stays at the bottom of the list while products are chosen: how many, the four batch actions and a way out.
 * On a laptop the actions are buttons; on a phone and a tablet they fold into a menu, and with nothing chosen yet the
 * bar explains that tapping a perfume chooses it.
 */
@Component({
  selector: 'app-product-batch-bar',
  imports: [ButtonComponent, MenuComponent],
  templateUrl: './product-batch-bar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductBatchBarComponent {
  /** How many products are chosen. */
  readonly count = input.required<number>();
  /** Whether a batch is on its way to the API, so the actions wait. */
  readonly isBusy = input(false);
  /** The administrator picked an action for every chosen product. */
  readonly actionChosen = output<ProductBatchAction>();
  /** The administrator stopped choosing products. */
  readonly cancelled = output();

  protected readonly labels = productBatchLabels;
  protected readonly actions = batchActions;
  protected readonly hasSelection = computed(() => this.count() > 0);
  protected readonly countText = computed(() => productBatchLabels.selectedCount(this.count()));
  protected readonly menuItems: MenuItem[] = batchActions.map((action) => ({
    id: action,
    label: productBatchLabels.actions[action],
  }));
  protected readonly menuLabel = computed(() => `Acciones para ${this.countText()}`);

  protected choose(action: string): void {
    if (isBatchAction(action) && !this.isBusy()) {
      this.actionChosen.emit(action);
    }
  }
}
