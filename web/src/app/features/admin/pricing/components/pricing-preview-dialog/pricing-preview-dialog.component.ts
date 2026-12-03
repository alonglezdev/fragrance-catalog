import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { PricingPreview } from '../../../../../core/api/api-models';
import { BadgeComponent } from '../../../../../shared/ui/badge/badge.component';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { DialogComponent } from '../../../../../shared/ui/dialog/dialog.component';
import { PricePipe } from '../../../../../shared/util/price.pipe';

const maxListedChanges = 100;

/** What a pricing change would do, product by product, with the only button that saves it. */
@Component({
  selector: 'app-pricing-preview-dialog',
  imports: [BadgeComponent, ButtonComponent, DialogComponent, PricePipe],
  templateUrl: './pricing-preview-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingPreviewDialogComponent {
  /** Whether the dialog is open; closing it drops the change. */
  readonly open = model(false);
  /** Result of the preview. */
  readonly preview = input.required<PricingPreview>();
  /** Whether the change is being saved. */
  readonly isSaving = input(false);
  /** The administrator confirmed the change. */
  readonly confirmed = output();

  protected readonly summary = computed(() => {
    const { changedCount, productCount } = this.preview();
    if (changedCount === 0) {
      return 'Ningún precio cambia.';
    }
    const perfumes =
      changedCount === 1
        ? '1 perfume cambia'
        : `${changedCount.toLocaleString('es-MX')} perfumes cambian`;
    return `${perfumes} de precio, de ${productCount.toLocaleString('es-MX')}.`;
  });
  protected readonly listedChanges = computed(() =>
    this.preview().changes.slice(0, maxListedChanges),
  );
  protected readonly hiddenCount = computed(
    () => this.preview().changes.length - this.listedChanges().length,
  );
  protected readonly hasListedChanges = computed(() => this.listedChanges().length > 0);
  protected readonly hasHiddenChanges = computed(() => this.hiddenCount() > 0);
  protected readonly hiddenCountText = computed(
    () => `Y ${this.hiddenCount().toLocaleString('es-MX')} más.`,
  );
}
