import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TextFieldComponent } from '../../../../../shared/ui/text-field/text-field.component';
import { searchableText } from '../../../../../shared/util/searchable-text';
import { TargetSearchTexts } from '../../data-access/pricing-labels';

/** A perfume or a brand that can be found by name. */
export interface SearchTarget {
  /** Id the API knows it by. */
  readonly id: string;
  /** Name shown and searched, ignoring case and accents. */
  readonly label: string;
}

const maxMatches = 8;

/** Search of a perfume or a brand by name, showing the first matches as buttons to choose one. */
@Component({
  selector: 'app-target-search',
  imports: [TextFieldComponent],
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
