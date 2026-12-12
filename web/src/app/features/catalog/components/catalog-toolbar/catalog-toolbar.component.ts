import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CatalogSort } from '../../../../core/api/api-models';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { SelectOption } from '../../../../shared/ui/select-field/select-field.component';
import { TextFieldComponent } from '../../../../shared/ui/text-field/text-field.component';
import {
  activeFilterCountLabel,
  chosenSortLabel,
  sortFieldLabel,
  sortLabels,
} from '../../data-access/catalog-labels';

const sortOrder: readonly CatalogSort[] = ['Name', 'PriceAscending', 'PriceDescending'];

const isCatalogSort = (value: string): value is CatalogSort =>
  (sortOrder as readonly string[]).includes(value);

const sortBaseClasses =
  'relative flex size-12 shrink-0 items-center justify-center rounded-control border ' +
  'sm:w-auto sm:justify-between sm:gap-3 sm:border-border-strong sm:bg-surface-raised sm:px-3 sm:text-ink ' +
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus';
const defaultSortClasses = 'border-border-strong bg-surface-raised text-ink';
const chosenSortClasses = 'border-ink bg-ink text-ink-inverse';

/**
 * Search, order and filters of the listing in one slim row. The order is a native select under its own face: on a
 * phone an icon that turns dark when the customer picked an order other than the usual one; from tablets up a box as
 * tall as the search that reads "Ordenar: Nombre", so it is not taken for a price filter while the open list keeps the
 * plain options. Screen readers hear it as "Ordenar por".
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
  protected readonly chosenSortText = computed(() => chosenSortLabel(this.sort()));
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
