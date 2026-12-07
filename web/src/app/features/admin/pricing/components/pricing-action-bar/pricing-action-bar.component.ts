import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Bar with the main action of a pricing screen, fixed above the section bar on a phone so the action is always at hand,
 * or at the bottom of the screen on the editing screens, which hide that bar. On a computer it ends the content.
 */
@Component({
  selector: 'app-pricing-action-bar',
  template: '<ng-content />',
  host: {
    class:
      'sticky bottom-16 z-10 -mx-4 flex flex-col gap-2 border-t border-border bg-surface-light px-4 pt-3 pb-4 ' +
      'group-data-focused/panel:bottom-0 md:bottom-0 md:mx-0 md:px-0',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricingActionBarComponent {}
