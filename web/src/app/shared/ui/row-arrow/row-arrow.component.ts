import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Arrow at the end of a row that opens another screen. The row already says where it leads, so it is decorative. */
@Component({
  selector: 'app-row-arrow',
  template: `
    <svg
      viewBox="0 0 24 24"
      class="size-5"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      aria-hidden="true"
    >
      <path d="M9 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  `,
  host: { class: 'shrink-0 text-muted' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RowArrowComponent {}
