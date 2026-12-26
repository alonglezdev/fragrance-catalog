import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AlertRow } from '../../data-access/alert-row';
import { alertsLabels } from '../../data-access/alerts-labels';
import { AlertGroups } from '../../data-access/alerts.store';
import { AlertRowComponent } from '../alert-row/alert-row.component';

/** One kind of alert: the ones still to review, then the reviewed ones folded under "Revisadas (n)". */
@Component({
  selector: 'app-alert-list',
  imports: [AlertRowComponent],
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

  protected isReviewing(row: AlertRow): boolean {
    return this.isReviewingAll() || this.reviewingIds().has(row.id);
  }
}
