import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Grey placeholder with the shape of content that is still loading. Its size comes from the classes it receives. */
@Component({
  selector: 'app-skeleton',
  template: '',
  host: {
    class: 'block animate-skeleton rounded-control bg-surface-sunken',
    'aria-hidden': 'true',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent {}
