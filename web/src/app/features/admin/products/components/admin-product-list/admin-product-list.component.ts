import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AdminProduct } from '../../../../../core/api/api-models';
import {
  adminExceptionPath,
  adminNewExceptionPath,
  pricingProductParam,
} from '../../../../../core/navigation/admin-links';
import { BadgeComponent, BadgeTone } from '../../../../../shared/ui/badge/badge.component';
import { MenuComponent, MenuItem } from '../../../../../shared/ui/menu/menu.component';
import { PricePipe } from '../../../../../shared/util/price.pipe';
import { profitTextClasses, profitTone } from '../../../../../shared/util/profit-tone';
import {
  exceptionActionLabels,
  priceSourceLabels,
  profitNotes,
} from '../../../../../core/price-source/price-source';
import {
  productBatchLabels,
  productDetails,
  productMenuLabels,
  productTitle,
} from '../../data-access/products-labels';
import { ProductThumbnailComponent } from '../product-thumbnail/product-thumbnail.component';

/** A product with the change the administrator asked for, hiding or featuring it. */
export interface ProductFlagChange {
  /** Product to change. */
  readonly product: AdminProduct;
  /** New value: hidden or featured when true. */
  readonly value: boolean;
}

/** Where the perfume's own exception is opened: the exception itself, or a new one with the perfume chosen. */
export interface ExceptionLink {
  /** Address of the exception page. */
  readonly path: string;
  /** Query that chooses the perfume of a new exception, or null to edit one. */
  readonly queryParams: Readonly<Record<string, string>> | null;
}

interface ProductStatus {
  readonly label: string;
  readonly tone: BadgeTone;
}

const cardBaseClasses =
  'relative flex items-start gap-3 rounded-card bg-surface-raised p-3 shadow-card';

type ProductAction = 'hidden' | 'featured' | 'exception';

const isProductAction = (value: string): value is ProductAction =>
  value === 'hidden' || value === 'featured' || value === 'exception';

/**
 * Products of the panel with the name customers see, their cost, price, profit, what set the price and their status.
 * Each one has a menu to hide or show it, feature it or take it out, and create or edit its exception, and a box to
 * choose it for a batch action: always in the table, and on a card only while choosing, when tapping the card ticks it. Up to a laptop
 * each product is a compact card; from there up it is a table row, wide enough to need no scrolling, so menus are never
 * cut off.
 */
@Component({
  selector: 'app-admin-product-list',
  imports: [BadgeComponent, MenuComponent, PricePipe, ProductThumbnailComponent],
  templateUrl: './admin-product-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminProductListComponent {
  /** Products of the page on screen. */
  readonly products = input.required<readonly AdminProduct[]>();
  /** Products waiting for the API, whose actions wait too. */
  readonly pendingProductIds = input<ReadonlySet<string>>(new Set());
  /** Products chosen for a batch action. */
  readonly selectedIds = input<ReadonlySet<string>>(new Set());
  /** Whether every product of the page is chosen. */
  readonly isPageSelected = input(false);
  /** Whether the cards are being chosen, which turns each card into a box to tick and hides its menu. */
  readonly isSelecting = input(false);
  /** The administrator chose a product or took it out of the choice. */
  readonly selectionToggle = output<string>();
  /** The administrator chose every product of the page, or none. */
  readonly pageSelectionChange = output<boolean>();
  /** The administrator hid a product or showed it again. */
  readonly hiddenChange = output<ProductFlagChange>();
  /** The administrator featured a product or took it out. */
  readonly featuredChange = output<ProductFlagChange>();
  /** The administrator wants to create or edit the perfume's own exception. */
  readonly exceptionOpened = output<ExceptionLink>();

  protected readonly batchLabels = productBatchLabels;

  protected isSelected(product: AdminProduct): boolean {
    return this.selectedIds().has(product.id);
  }

  protected selectId(product: AdminProduct): string {
    return `seleccionar-${product.id}`;
  }

  protected cardClasses(product: AdminProduct): string {
    const chosen = this.isSelecting() && this.isSelected(product) ? ' ring-2 ring-ink' : '';
    return `${cardBaseClasses}${chosen}`;
  }

  protected selectLabel(product: AdminProduct): string {
    return productBatchLabels.select(`${product.brandName} ${productTitle(product)}`);
  }

  protected changePageSelection(event: Event): void {
    this.pageSelectionChange.emit((event.target as HTMLInputElement).checked);
  }

  protected title(product: AdminProduct): string {
    return productTitle(product);
  }

  protected details(product: AdminProduct): string {
    return productDetails(product);
  }

  protected priceSource(product: AdminProduct): string {
    return priceSourceLabels[product.appliedRuleType];
  }

  protected hasException(product: AdminProduct): boolean {
    return product.appliedRuleType === 'ProductRule' || product.appliedRuleType === 'BrandRule';
  }

  protected statuses(product: AdminProduct): ProductStatus[] {
    return [this.availability(product), ...this.flags(product)];
  }

  protected notableStatuses(product: AdminProduct): ProductStatus[] {
    const availability = this.availability(product);
    return availability.tone === 'success'
      ? this.flags(product)
      : [availability, ...this.flags(product)];
  }

  protected profitNote(product: AdminProduct): string | null {
    const tone = profitTone(product.profit, product.isLowProfit);
    return tone === 'healthy' ? null : profitNotes[tone];
  }

  protected profitClass(product: AdminProduct): string {
    const tone = profitTone(product.profit, product.isLowProfit);
    return tone === 'healthy' ? 'text-ink' : `font-semibold ${profitTextClasses[tone]}`;
  }

  protected menuLabel(product: AdminProduct): string {
    return productMenuLabels.menu(`${product.brandName} ${productTitle(product)}`);
  }

  protected menuItems(product: AdminProduct): MenuItem[] {
    return [
      { id: 'hidden', label: product.isHidden ? productMenuLabels.show : productMenuLabels.hide },
      {
        id: 'featured',
        label: product.isFeatured ? productMenuLabels.unfeature : productMenuLabels.feature,
      },
      {
        id: 'exception',
        label: product.productExceptionId
          ? exceptionActionLabels.edit
          : exceptionActionLabels.create,
      },
    ];
  }

  protected isPending(product: AdminProduct): boolean {
    return this.pendingProductIds().has(product.id);
  }

  protected choose(product: AdminProduct, action: string): void {
    if (!isProductAction(action) || (action !== 'exception' && this.isPending(product))) {
      return;
    }
    if (action === 'hidden') {
      this.hiddenChange.emit({ product, value: !product.isHidden });
    } else if (action === 'featured') {
      this.featuredChange.emit({ product, value: !product.isFeatured });
    } else {
      this.exceptionOpened.emit(this.exceptionLink(product));
    }
  }

  private exceptionLink(product: AdminProduct): ExceptionLink {
    const exceptionId = product.productExceptionId;
    return exceptionId
      ? { path: adminExceptionPath(exceptionId), queryParams: null }
      : { path: adminNewExceptionPath, queryParams: { [pricingProductParam]: product.id } };
  }

  private availability(product: AdminProduct): ProductStatus {
    if (product.isDiscontinued) {
      return { label: 'Descontinuado', tone: 'danger' };
    }
    return product.isAvailable
      ? { label: 'Disponible', tone: 'success' }
      : { label: 'Sin existencias', tone: 'warning' };
  }

  private flags(product: AdminProduct): ProductStatus[] {
    const flags: ProductStatus[] = [];
    if (product.isHidden) {
      flags.push({ label: 'Oculto', tone: 'neutral' });
    }
    if (product.isFeatured) {
      flags.push({ label: 'Destacado', tone: 'sale' });
    }
    return flags;
  }
}
