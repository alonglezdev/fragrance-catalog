import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminProduct } from '../../../../../core/api/api-models';
import {
  adminExceptionPath,
  adminNewExceptionPath,
  pricingProductParam,
} from '../../../../../core/navigation/admin-links';
import { BadgeComponent, BadgeTone } from '../../../../../shared/ui/badge/badge.component';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { PricePipe } from '../../../../../shared/util/price.pipe';
import { profitTextClasses, profitTone } from '../../../../../shared/util/profit-tone';
import {
  exceptionActionLabels,
  priceSourceLabels,
  profitNotes,
} from '../../data-access/products-labels';
import { ProductThumbnailComponent } from '../product-thumbnail/product-thumbnail.component';

/** A product with the change the administrator asked for, hiding or featuring it. */
export interface ProductFlagChange {
  /** Product to change. */
  readonly product: AdminProduct;
  /** New value: hidden or featured when true. */
  readonly value: boolean;
}

interface ProductStatus {
  readonly label: string;
  readonly tone: BadgeTone;
}

/** Link to the perfume's own exception, to edit it or to create one. */
interface ExceptionAction {
  readonly label: string;
  readonly accessibleName: string;
  readonly path: string;
  readonly queryParams: Readonly<Record<string, string>> | null;
}

/**
 * Products of the panel with their cost, price, profit, what set the price and status, and the actions to hide, feature,
 * and create or edit the perfume's exception. On a phone each product is a compact card; from medium screens up it is a table row.
 */
@Component({
  selector: 'app-admin-product-list',
  imports: [RouterLink, BadgeComponent, ButtonComponent, PricePipe, ProductThumbnailComponent],
  templateUrl: './admin-product-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminProductListComponent {
  /** Products of the page on screen. */
  readonly products = input.required<readonly AdminProduct[]>();
  /** Products waiting for the API, whose buttons wait too. */
  readonly pendingProductIds = input<ReadonlySet<string>>(new Set());
  /** The administrator hid a product or showed it again. */
  readonly hiddenChange = output<ProductFlagChange>();
  /** The administrator featured a product or took it out. */
  readonly featuredChange = output<ProductFlagChange>();

  protected priceSource(product: AdminProduct): string {
    return priceSourceLabels[product.appliedRuleType];
  }

  protected exceptionAction(product: AdminProduct): ExceptionAction {
    const exceptionId = product.productExceptionId;
    if (exceptionId) {
      return {
        label: exceptionActionLabels.edit,
        accessibleName: exceptionActionLabels.editOf(product.name),
        path: adminExceptionPath(exceptionId),
        queryParams: null,
      };
    }
    return {
      label: exceptionActionLabels.create,
      accessibleName: exceptionActionLabels.createFor(product.name),
      path: adminNewExceptionPath,
      queryParams: { [pricingProductParam]: product.id },
    };
  }

  protected statuses(product: AdminProduct): ProductStatus[] {
    const statuses: ProductStatus[] = [];
    if (product.isDiscontinued) {
      statuses.push({ label: 'Descontinuado', tone: 'danger' });
    } else if (product.isAvailable) {
      statuses.push({ label: 'Disponible', tone: 'success' });
    } else {
      statuses.push({ label: 'Sin existencias', tone: 'warning' });
    }
    if (product.isHidden) {
      statuses.push({ label: 'Oculto', tone: 'neutral' });
    }
    if (product.isFeatured) {
      statuses.push({ label: 'Destacado', tone: 'sale' });
    }
    return statuses;
  }

  protected profitNote(product: AdminProduct): string | null {
    const tone = profitTone(product.profit, product.isLowProfit);
    return tone === 'healthy' ? null : profitNotes[tone];
  }

  protected profitClass(product: AdminProduct): string {
    const tone = profitTone(product.profit, product.isLowProfit);
    return tone === 'healthy' ? 'text-ink' : `font-semibold ${profitTextClasses[tone]}`;
  }

  protected hiddenActionLabel(product: AdminProduct): string {
    return product.isHidden ? 'Mostrar' : 'Ocultar';
  }

  protected featuredActionLabel(product: AdminProduct): string {
    return product.isFeatured ? 'Quitar destacado' : 'Destacar';
  }

  protected isPending(product: AdminProduct): boolean {
    return this.pendingProductIds().has(product.id);
  }

  protected toggleHidden(product: AdminProduct): void {
    this.hiddenChange.emit({ product, value: !product.isHidden });
  }

  protected toggleFeatured(product: AdminProduct): void {
    this.featuredChange.emit({ product, value: !product.isFeatured });
  }
}
