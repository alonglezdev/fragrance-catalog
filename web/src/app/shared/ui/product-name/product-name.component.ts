import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { perfumeDetails, PerfumeIdentity } from '../../util/perfume-text';

const underlineClasses =
  'underline decoration-border-strong underline-offset-4 group-hover:decoration-ink';

/**
 * How the whole panel names a perfume: the name customers see and, below, its size and audience ("80 ml · Dama"), which
 * tell apart perfumes with the same name. Content placed inside follows the name on its line, such as "· pierdes $120".
 */
@Component({
  selector: 'app-product-name',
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

  protected readonly details = computed(() => perfumeDetails(this.product()));
  protected readonly role = computed(() => (this.headingLevel() === null ? null : 'heading'));
  protected readonly lineClasses = computed(() => (this.isUnderlined() ? underlineClasses : ''));
}
