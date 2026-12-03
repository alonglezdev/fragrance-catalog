import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastService } from './core/toast/toast.service';
import { ToastRegionComponent } from './shared/ui/toast/toast-region.component';

/** Root of the application: hosts the public catalog and the admin panel through the router, and the toasts of both. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastRegionComponent],
  template: `
    <router-outlet />
    <app-toast-region
      [toasts]="toastService.toasts()"
      (dismissed)="toastService.dismiss($event)"
      (actionSelected)="toastService.runAction($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly toastService = inject(ToastService);
}
