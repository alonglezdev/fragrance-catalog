import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { PricingRule } from '../../../../../core/api/api-models';
import { BadgeComponent, BadgeTone } from '../../../../../shared/ui/badge/badge.component';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { describePriceAction, ruleScopeLabels } from '../../data-access/pricing-labels';
import { describePeriod } from '../../data-access/rule-dates';

/** Brand and product exceptions with what they do, when they apply and whether they are on, plus edit and on/off. */
@Component({
  selector: 'app-pricing-rule-list',
  imports: [BadgeComponent, ButtonComponent],
  templateUrl: './pricing-rule-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingRuleListComponent {
  /** Exceptions to show. */
  readonly rules = input.required<readonly PricingRule[]>();
  /** Name of the target of each product rule by its id. */
  readonly targetNames = input<ReadonlyMap<string, string>>(new Map());
  /** Whether the page waits for the API. */
  readonly isBusy = input(false);
  /** The administrator wants to change a rule. */
  readonly editRequested = output<PricingRule>();
  /** The administrator wants to switch a rule on or off. */
  readonly toggleRequested = output<PricingRule>();

  protected readonly isEmpty = computed(() => this.rules().length === 0);

  protected targetName(rule: PricingRule): string {
    return (
      this.targetNames().get(rule.targetId) ??
      (rule.scope === 'Brand' ? 'Marca' : 'Perfume no disponible')
    );
  }

  protected scopeLabel(rule: PricingRule): string {
    return ruleScopeLabels[rule.scope];
  }

  protected actionText(rule: PricingRule): string {
    return describePriceAction(rule.action, rule.value);
  }

  protected periodText(rule: PricingRule): string {
    return describePeriod(rule.startsAt, rule.endsAt);
  }

  protected toggleLabel(rule: PricingRule): string {
    return rule.isActive ? 'Desactivar' : 'Activar';
  }

  protected statusTone(rule: PricingRule): BadgeTone {
    return rule.isActive ? 'success' : 'neutral';
  }

  protected statusLabel(rule: PricingRule): string {
    return rule.isActive ? 'Activa' : 'Inactiva';
  }
}
