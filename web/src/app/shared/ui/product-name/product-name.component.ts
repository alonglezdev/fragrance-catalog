import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { giftSetText, perfumeColumns, PerfumeIdentity } from '../../util/perfume-text';
import { FactColumnsComponent } from '../fact-columns/fact-columns.component';

const underlineClasses =
  'underline decoration-border-strong underline-offset-4 group-hover:decoration-ink';

/**
 * How the whole panel names a perfume: the name customers see and, below, its size and audience in two columns, which
 * tell apart perfumes with the same name. A gift set adds a line with its pieces.
 */
@Component({
  selector: 'app-product-name',
  imports: [FactColumnsComponent],
  templateUrl: './product-name.component.html',
  host: { class: 'flex min-w-0 flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductNameComponent {
  /** Perfume to name. */
  readonly product = input.required<PerfumeIdentity>();
  /** Brand shown above the name, or null where it is already known. */
  readonly brandName = input<string | null>(null);
  /** Level of the name as a heading, or null when it is plain text. */
  readonly headingLevel = input<number | null>(null);
  /** Whether the line of the name is underlined, for a link among plain text; the link carries the `group` class. */
  readonly isUnderlined = input(false);

  protected readonly columns = computed(() => perfumeColumns(this.product()));
  protected readonly pieces = computed(() => {
    const { pieceCount } = this.product();
    return pieceCount === null ? null : giftSetText(pieceCount);
  });
  protected readonly role = computed(() => (this.headingLevel() === null ? null : 'heading'));
  protected readonly lineClasses = computed(() => (this.isUnderlined() ? underlineClasses : ''));
}
