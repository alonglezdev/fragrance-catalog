import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ProductNameComponent } from '../../../../../shared/ui/product-name/product-name.component';
import { ProductThumbnailComponent } from '../../../../../shared/ui/product-thumbnail/product-thumbnail.component';
import { TextFieldComponent } from '../../../../../shared/ui/text-field/text-field.component';
import { PerfumeIdentity } from '../../../../../shared/util/perfume-text';
import { searchableText } from '../../../../../shared/util/searchable-text';
import { TargetSearchTexts } from '../../data-access/pricing-labels';

/** A perfume or a brand that can be found by name. */
export interface SearchTarget {
  /** Id the API knows it by. */
  readonly id: string;
  /** Name searched, ignoring case and accents. */
  readonly label: string;
  /** The perfume, or null for a brand, which shows its label. */
  readonly perfume: PerfumeIdentity | null;
  /** Brand of the perfume, or null for a brand or when unknown. */
  readonly brandName: string | null;
  /** Photo of the perfume, which tells apart two with the same name, or null when there is none. */
  readonly imageUrl: string | null;
}

const maxMatches = 8;

/** Search of a perfume or a brand by name, showing the first matches as buttons to choose one. */
@Component({
  selector: 'app-target-search',
  imports: [ProductNameComponent, ProductThumbnailComponent, TextFieldComponent],
  templateUrl: './target-search.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TargetSearchComponent {
  /** Label, example and messages of the search. */
  readonly texts = input.required<TargetSearchTexts>();
  /** Everything that can be found. */
  readonly targets = input.required<readonly SearchTarget[]>();
  /** Error to show under the search, such as a missing choice. */
  readonly error = input<string | null>(null);
  /** The administrator chose one of the matches. */
  readonly chosen = output<SearchTarget>();

  protected readonly search = signal('');
  private readonly normalizedSearch = computed(() => searchableText(this.search()));
  protected readonly matches = computed(() => {
    const search = this.normalizedSearch();
    if (search === '') {
      return [];
    }
    return this.targets()
      .filter((target) => searchableText(target.label).includes(search))
      .slice(0, maxMatches);
  });
  protected readonly hasMatches = computed(() => this.matches().length > 0);
  protected readonly hasNoMatches = computed(
    () => this.normalizedSearch() !== '' && this.matches().length === 0,
  );

  protected choose(target: SearchTarget): void {
    this.search.set('');
    this.chosen.emit(target);
  }
}
