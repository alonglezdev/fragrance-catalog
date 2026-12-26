import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PricingRule } from '../../../../../core/api/api-models';
import { adminExceptionPath } from '../../../../../core/navigation/admin-links';
import { targetPerfumeOf, targetText } from '../../../../../core/price-source/rule-target';
import { BadgeComponent } from '../../../../../shared/ui/badge/badge.component';
import { MenuComponent, MenuItem } from '../../../../../shared/ui/menu/menu.component';
import { ProductNameComponent } from '../../../../../shared/ui/product-name/product-name.component';
import { FilterChipDirective } from '../../../../../shared/ui/filter-chip/filter-chip.directive';
import { RowListDirective } from '../../../../../shared/ui/row-list/row-list.directive';
import { profitTextClasses } from '../../../../../shared/util/profit-tone';
import {
  ExceptionFilter,
  exceptionEmptyTexts,
  exceptionDateNotes,
  exceptionFilterLabel,
  exceptionMenuLabel,
  exceptionMenuLabels,
  exceptionSentence,
  filterExceptions,
  ruleImpactLines,
} from '../../data-access/pricing-labels';

/** What the administrator wants to do with an exception from its menu. */
export type ExceptionAction = 'edit' | 'pause' | 'resume' | 'remove';

/** An exception chosen in its menu, with the action. */
export interface ExceptionActionRequest {
  /** The exception. */
  readonly rule: PricingRule;
  /** What to do with it. */
  readonly action: ExceptionAction;
}

const filters: readonly ExceptionFilter[] = ['active', 'all'];

/**
 * The exceptions in rows, filtered by chips between the active ones (chosen at first) and all. Each row says in words
 * what the exception does, warns when it sells at a loss or under the minimum profit, and opens the exception; its menu
 * offers editing, pausing or resuming, and deleting.
 */
@Component({
  selector: 'app-exception-list',
  imports: [
    BadgeComponent,
    FilterChipDirective,
    MenuComponent,
    ProductNameComponent,
    RouterLink,
    RowListDirective,
  ],
  templateUrl: './exception-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExceptionListComponent {
  /** Exceptions, active or paused. */
  readonly rules = input.required<readonly PricingRule[]>();
  /** Instant the dates are compared with. */
  readonly now = input.required<Date>();
  /** The administrator chose an action of an exception. */
  readonly actionRequested = output<ExceptionActionRequest>();

  protected readonly filter = signal<ExceptionFilter>('active');
  protected readonly chips = computed(() =>
    filters.map((filter) => ({
      filter,
      label: exceptionFilterLabel(filter, filterExceptions(this.rules(), filter).length),
      isChosen: filter === this.filter(),
    })),
  );
  protected readonly shownRules = computed(() =>
    filterExceptions(this.rules(), this.filter()).map((rule) => ({
      rule,
      perfume: targetPerfumeOf(rule),
      link: adminExceptionPath(rule.id),
      sentence: exceptionSentence(rule.action, rule.value),
      dateNotes: exceptionDateNotes(rule, this.now()),
      impactLines: ruleImpactLines(rule).map((line) => ({
        text: line.text,
        classes: profitTextClasses[line.tone],
      })),
      menuLabel: exceptionMenuLabel(targetText(rule)),
      menuItems: menuItemsOf(rule),
    })),
  );
  protected readonly hasRules = computed(() => this.rules().length > 0);
  protected readonly hasShownRules = computed(() => this.shownRules().length > 0);
  protected readonly emptyText = computed(() =>
    this.rules().length === 0 ? exceptionEmptyTexts.none : exceptionEmptyTexts.noneActive,
  );

  protected choose(rule: PricingRule, action: string): void {
    if (isExceptionAction(action)) {
      this.actionRequested.emit({ rule, action });
    }
  }
}

const isExceptionAction = (value: string): value is ExceptionAction =>
  Object.hasOwn(exceptionMenuLabels, value);

const menuItemsOf = (rule: PricingRule): MenuItem[] => [
  { id: 'edit', label: exceptionMenuLabels.edit },
  rule.isActive
    ? { id: 'pause', label: exceptionMenuLabels.pause }
    : { id: 'resume', label: exceptionMenuLabels.resume },
  { id: 'remove', label: exceptionMenuLabels.remove, isDestructive: true },
];
