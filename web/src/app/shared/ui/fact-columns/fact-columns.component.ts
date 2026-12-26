import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Short facts of a perfume, such as its size and its audience, on one line and in columns. The first column has a fixed
 * width, so in a list the second one starts at the same place on every row.
 */
@Component({
  selector: 'app-fact-columns',
  template: `
    @for (fact of facts(); track $index) {
      <span class="min-w-14 last:min-w-0">{{ fact }}</span>&ngsp;
    }
  `,
  host: { class: 'flex flex-wrap gap-x-3' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FactColumnsComponent {
  /** Facts to show, one per column. */
  readonly facts = input.required<readonly string[]>();
}
