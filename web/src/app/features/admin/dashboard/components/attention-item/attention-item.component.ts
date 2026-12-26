import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductNameComponent } from '../../../../../shared/ui/product-name/product-name.component';
import { RowArrowComponent } from '../../../../../shared/ui/row-arrow/row-arrow.component';
import { TextActionDirective } from '../../../../../shared/ui/text-action/text-action.directive';
import { profitTextClasses } from '../../../../../shared/util/profit-tone';
import { AttentionItem, AttentionRow } from '../../data-access/attention-items';

const lossNoteClasses = `font-semibold ${profitTextClasses.loss}`;
const noteClasses = 'text-muted';

/**
 * One pending item of the summary: the sentence with the count and the action that deals with it and, beside it on a
 * laptop, a few examples. Only money lost has a color; how urgent an item is shows in its place on the list.
 */
@Component({
  selector: 'app-attention-item',
  imports: [ProductNameComponent, RouterLink, RowArrowComponent, TextActionDirective],
  templateUrl: './attention-item.component.html',
  host: { class: 'grid gap-x-10 gap-y-1 py-5 lg:grid-cols-3' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttentionItemComponent {
  /** Item to show. */
  readonly item = input.required<AttentionItem>();

  protected noteClass(row: AttentionRow): string {
    return row.isLoss ? lossNoteClasses : noteClasses;
  }
}
