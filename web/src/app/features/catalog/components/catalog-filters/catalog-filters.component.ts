import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CatalogBrand } from '../../../../core/api/api-models';
import { CheckboxComponent } from '../../../../shared/ui/checkbox/checkbox.component';
import { NumberFieldComponent } from '../../../../shared/ui/number-field/number-field.component';
import {
  SelectFieldComponent,
  SelectOption,
} from '../../../../shared/ui/select-field/select-field.component';
import { genderFilters, genderLabels, saleOnlyLabel } from '../../data-access/catalog-labels';
import { GenderFilter, ListingFilters } from '../../data-access/listing-filters';

/** A price range the customer typed; null means no limit on that side. */
export interface PriceRange {
  readonly minPrice: number | null;
  readonly maxPrice: number | null;
}

const isGenderFilter = (value: string): value is GenderFilter =>
  (genderFilters as readonly string[]).includes(value);

/** Brand, gender, price and sale controls of the listing. It only reports changes; the page applies them. */
@Component({
  selector: 'app-catalog-filters',
  imports: [CheckboxComponent, NumberFieldComponent, SelectFieldComponent],
  templateUrl: './catalog-filters.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogFiltersComponent {
  /** Filters currently applied. */
  readonly filters = input.required<ListingFilters>();
  /** Brands to choose from. */
  readonly brands = input.required<readonly CatalogBrand[]>();
  /** Emits the chosen brand slug, or null for every brand. */
  readonly brandChange = output<string | null>();
  /** Emits the chosen gender, or null for every gender. */
  readonly genderChange = output<GenderFilter | null>();
  /** Emits whether only perfumes on sale should show. */
  readonly saleOnlyChange = output<boolean>();
  /** Emits the typed price range. */
  readonly priceRangeChange = output<PriceRange>();

  protected readonly saleOnlyLabel = saleOnlyLabel;
  protected readonly brandOptions = computed<SelectOption[]>(() =>
    this.brands().map((brand) => ({ value: brand.slug, label: brand.name })),
  );
  protected readonly genderOptions: readonly SelectOption[] = genderFilters.map((gender) => ({
    value: gender,
    label: genderLabels[gender],
  }));
  protected readonly selectedBrand = computed(() => this.filters().brandSlug ?? '');
  protected readonly selectedGender = computed(() => this.filters().gender ?? '');

  protected chooseBrand(slug: string): void {
    this.brandChange.emit(slug || null);
  }

  protected chooseGender(value: string): void {
    this.genderChange.emit(isGenderFilter(value) ? value : null);
  }

  protected typeMinPrice(minPrice: number | null): void {
    this.priceRangeChange.emit({ minPrice, maxPrice: this.filters().maxPrice });
  }

  protected typeMaxPrice(maxPrice: number | null): void {
    this.priceRangeChange.emit({ minPrice: this.filters().minPrice, maxPrice });
  }
}
