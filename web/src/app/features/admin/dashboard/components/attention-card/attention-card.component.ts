import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductNameComponent } from '../../../../../shared/ui/product-name/product-name.component';
import { AttentionCard, AttentionTone } from '../../data-access/attention-cards';

const markerClasses: Readonly<Record<AttentionTone, string>> = {
  danger: 'bg-danger',
  warning: 'bg-warning',
  neutral: 'bg-border-strong',
};

/** One pending item of the summary: the sentence with the count, a few examples and the action that deals with it. */
@Component({
  selector: 'app-attention-card',
  imports: [ProductNameComponent, RouterLink],
  templateUrl: './attention-card.component.html',
  host: { class: 'flex flex-col gap-3 rounded-card bg-surface-raised p-4 shadow-card md:p-5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttentionCardComponent {
  /** Item to show. */
  readonly card = input.required<AttentionCard>();

  protected readonly markerClass = computed(() => markerClasses[this.card().tone]);
}
