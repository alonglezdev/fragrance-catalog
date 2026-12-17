import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CatalogBrand } from '../../../../core/api/api-models';
import { CheckboxComponent } from '../../../../shared/ui/checkbox/checkbox.component';
import { NumberFieldComponent } from '../../../../shared/ui/number-field/number-field.component';
import {
  SelectFieldComponent,
  SelectOption,
} from '../../../../shared/ui/select-field/select-field.component';
import {
  genderFilters,
  genderLabels,
  invertedPricesMessage,
  giftSetOnlyLabel,
  saleOnlyLabel,
} from '../../data-access/catalog-labels';
import { GenderFilter, ListingFilters, PriceRange } from '../../data-access/listing-filters';

/** The end of the price range the customer typed; null means no limit on that side. */
export type PriceRangeChange =
  { readonly minPrice: number | null } | { readonly maxPrice: number | null };

let lastPanelNumber = 0;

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
  /** Price range in the fields, which may not be applied yet. */
  readonly priceRange = input.required<PriceRange>();
  /** Whether the price range is inverted and has to be corrected. */
  readonly hasPriceRangeError = input(false);
  /** Brands to choose from. */
  readonly brands = input.required<readonly CatalogBrand[]>();
  /** Emits the chosen brand slug, or null for every brand. */
  readonly brandChange = output<string | null>();
  /** Emits the chosen gender, or null for every gender. */
  readonly genderChange = output<GenderFilter | null>();
  /** Emits whether only perfumes on sale should show. */
  readonly saleOnlyChange = output<boolean>();
  /** Emits whether only gift sets should show. */
  readonly giftSetOnlyChange = output<boolean>();
  /** Emits the end of the price range the customer typed. */
  readonly priceRangeChange = output<PriceRangeChange>();

  private readonly errorId = `price-range-error-${++lastPanelNumber}`;
  protected readonly priceErrorId = computed(() =>
    this.hasPriceRangeError() ? this.errorId : null,
  );
  protected readonly invertedPricesMessage = invertedPricesMessage;
  protected readonly saleOnlyLabel = saleOnlyLabel;
  protected readonly giftSetOnlyLabel = giftSetOnlyLabel;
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
    this.priceRangeChange.emit({ minPrice });
  }

  protected typeMaxPrice(maxPrice: number | null): void {
    this.priceRangeChange.emit({ maxPrice });
  }
}
