import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ActiveFilter } from '../../data-access/active-filters';

/** Applied filters as chips, each removed with one tap. On a phone they stay on one line that scrolls sideways. */
@Component({
  selector: 'app-active-filters',
  templateUrl: './active-filters.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActiveFiltersComponent {
  /** Filters applied now. */
  readonly filters = input.required<readonly ActiveFilter[]>();
  /** Emits the filter the customer removed. */
  readonly remove = output<ActiveFilter>();
}
