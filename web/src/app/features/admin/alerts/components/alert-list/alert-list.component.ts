import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RowListDirective } from '../../../../../shared/ui/row-list/row-list.directive';
import { TextActionDirective } from '../../../../../shared/ui/text-action/text-action.directive';
import {
  AlertBrandGroup,
  alertBlocksOf,
  firstOfBlocks,
  shownAlertCount,
} from '../../data-access/alert-blocks';
import { AlertRow } from '../../data-access/alert-row';
import { alertsLabels } from '../../data-access/alerts-labels';
import { AlertGroups } from '../../data-access/alerts.store';
import { AlertRowComponent } from '../alert-row/alert-row.component';

/**
 * One kind of alert: the first ones still to review, the rest behind "Ver más", and the reviewed ones folded under
 * "Revisadas (n)". Alerts that come from the same brand exception go together, with one link to edit it. On a laptop the
 * rows line up under column names.
 */
@Component({
  selector: 'app-alert-list',
  imports: [AlertRowComponent, RouterLink, RowListDirective, TextActionDirective],
  templateUrl: './alert-list.component.html',
  host: { class: 'flex flex-col gap-3' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertListComponent {
  /** Alerts of the list. */
  readonly groups = input.required<AlertGroups>();
  /** Alerts being marked as reviewed, by row id. */
  readonly reviewingIds = input<ReadonlySet<string>>(new Set());
  /** Whether every pending alert is being marked at once. */
  readonly isReviewingAll = input(false);
  /** Name of this kind of alert, for the accessible name of "Ver más". */
  readonly listName = input.required<string>();
  /** What the list says when there is no alert of this kind. */
  readonly emptyText = input.required<string>();
  /** What the list says when every alert of this kind is reviewed. */
  readonly allReviewedText = input.required<string>();
  /** The administrator marked an alert as reviewed. */
  readonly reviewed = output<AlertRow>();

  protected readonly labels = alertsLabels;
  protected readonly isEmpty = computed(
    () => this.groups().pending.length === 0 && this.groups().reviewed.length === 0,
  );

  protected readonly isExpanded = signal(false);
  private readonly allBlocks = computed(() => alertBlocksOf(this.groups().pending));
  protected readonly blocks = computed(() =>
    this.isExpanded() ? this.allBlocks() : firstOfBlocks(this.allBlocks(), shownAlertCount),
  );
  protected readonly hiddenCount = computed(() =>
    this.isExpanded() ? 0 : Math.max(this.groups().pending.length - shownAlertCount, 0),
  );

  protected groupTitle(group: AlertBrandGroup): string {
    return alertsLabels.brandGroup(group.brandName, group.count);
  }

  protected isReviewing(row: AlertRow): boolean {
    return this.isReviewingAll() || this.reviewingIds().has(row.id);
  }
}
