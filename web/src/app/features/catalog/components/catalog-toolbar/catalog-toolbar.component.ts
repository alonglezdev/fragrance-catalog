import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CatalogSort } from '../../../../core/api/api-models';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { SelectOption } from '../../../../shared/ui/select-field/select-field.component';
import { TextFieldComponent } from '../../../../shared/ui/text-field/text-field.component';
import {
  activeFilterCountLabel,
  sortFieldLabel,
  sortLabels,
} from '../../data-access/catalog-labels';

const sortOrder: readonly CatalogSort[] = ['Name', 'PriceAscending', 'PriceDescending'];

const isCatalogSort = (value: string): value is CatalogSort =>
  (sortOrder as readonly string[]).includes(value);

const sortBaseClasses =
  'relative flex size-12 shrink-0 items-center justify-center rounded-control border sm:h-12 sm:w-auto sm:gap-2 sm:border-0 sm:bg-transparent ' +
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus';
const defaultSortClasses = 'border-border-strong bg-surface-raised text-ink';
const chosenSortClasses = 'border-ink bg-ink text-ink-inverse';

/**
 * Search, order and filters of the listing in one slim row. The order is named "Ordenar por" so it is not mistaken for a
 * price filter: in sight from tablets up, and only for screen readers on a phone, where it is an icon over the native
 * select that turns dark when the customer picked an order other than the usual one.
 */
@Component({
  selector: 'app-catalog-toolbar',
  imports: [ButtonComponent, TextFieldComponent],
  templateUrl: './catalog-toolbar.component.html',
  host: { class: 'flex flex-wrap items-center gap-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogToolbarComponent {
  /** Text in the search box. */
  readonly searchText = input.required<string>();
  /** Order currently applied. */
  readonly sort = input.required<CatalogSort>();
  /** How many filters are applied, shown on the filters button. */
  readonly activeFilterCount = input(0);
  /** Emits the text as the customer types it. */
  readonly searchChange = output<string>();
  /** Emits the chosen order. */
  readonly sortChange = output<CatalogSort>();
  /** Emits when the customer asks for the filters. */
  readonly filtersClick = output();

  protected readonly activeFilterCountLabel = activeFilterCountLabel;
  protected readonly sortLabel = sortFieldLabel;
  protected readonly sortOptions: readonly SelectOption[] = sortOrder.map((sort) => ({
    value: sort,
    label: sortLabels[sort],
  }));
  protected readonly sortClasses = computed(
    () => `${sortBaseClasses} ${this.sort() === 'Name' ? defaultSortClasses : chosenSortClasses}`,
  );

  protected chooseSort(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (isCatalogSort(value)) {
      this.sortChange.emit(value);
    }
  }

  protected clearSearch(event: Event): void {
    this.searchChange.emit('');
    (event.currentTarget as HTMLElement).closest('form')?.querySelector('input')?.focus();
  }

  protected finishSearch(event: Event): void {
    event.preventDefault();
    (event.target as HTMLFormElement).querySelector('input')?.blur();
  }
}
