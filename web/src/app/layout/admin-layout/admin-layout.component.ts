import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta } from '@angular/platform-browser';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { loginPath } from '../../core/auth/admin-routes';
import { SessionService } from '../../core/auth/session.service';
import { isFocusedRoute } from '../../core/navigation/focused-route';
import {
  pendingAlertsBadgeText,
  pendingAlertsScreenReaderText,
  PendingAlertsService,
} from '../../core/pending-alerts/pending-alerts.service';
import { UnsavedChangesService } from '../../core/unsaved-changes/unsaved-changes.service';
import { ConfirmDialogComponent } from '../../shared/ui/confirm-dialog/confirm-dialog.component';
import { AdminSection, adminSections } from './admin-navigation';

/**
 * Shell of the admin panel, made for a phone: a short header with sign out, the page, and a bottom bar with the six
 * sections. From medium screens up the sections move to a side bar. Editing screens hide the bottom bar and sign out,
 * since they have their own button to go back or close. Leaving a form with unsaved changes asks first.
 */
@Component({
  selector: 'app-admin-layout',
  imports: [ConfirmDialogComponent, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  host: {
    class: 'group/panel flex min-h-dvh flex-col bg-surface-light md:flex-row',
    '[attr.data-focused]': 'focusedAttribute()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayoutComponent {
  protected readonly session = inject(SessionService);
  protected readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly router = inject(Router);

  private readonly pendingAlerts = inject(PendingAlertsService);
  protected readonly sections = adminSections;
  protected readonly pendingAlertsBadge = computed(() =>
    pendingAlertsBadgeText(this.pendingAlerts.count()),
  );
  private readonly pendingAlertsNote = computed(() =>
    pendingAlertsScreenReaderText(this.pendingAlerts.count()),
  );
  protected readonly isSigningOut = signal(false);
  private readonly isOnFocusedRoute = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => isFocusedRoute(this.router.routerState.snapshot.root)),
    ),
    { initialValue: isFocusedRoute(this.router.routerState.snapshot.root) },
  );
  protected readonly showsSectionBar = computed(() => !this.isOnFocusedRoute());
  protected readonly showsSignOut = computed(() => !this.isOnFocusedRoute());
  protected readonly focusedAttribute = computed(() => (this.isOnFocusedRoute() ? '' : null));
  protected readonly mainClasses = computed(() =>
    this.showsSectionBar()
      ? 'flex-1 px-4 pt-6 pb-28 md:px-8 md:pb-10'
      : 'flex-1 px-4 pt-6 pb-10 md:px-8',
  );

  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex, nofollow' });
    this.pendingAlerts.watch(inject(DestroyRef));
  }

  protected accessibleNameOf(section: AdminSection, label: string): string | null {
    const note = this.pendingAlertsNote();
    return section.showsPendingAlerts && note ? `${label}${note}` : null;
  }

  protected answerDiscardQuestion(isOpen: boolean): void {
    if (!isOpen) {
      this.unsavedChanges.answer(false);
    }
  }

  protected async signOut(): Promise<void> {
    if (!(await this.unsavedChanges.confirmLeave())) {
      return;
    }
    this.isSigningOut.set(true);
    try {
      await this.session.logout();
    } finally {
      this.isSigningOut.set(false);
      await this.router.navigateByUrl(loginPath);
    }
  }
}
