import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { UnsavedChangesService } from '../unsaved-changes/unsaved-changes.service';
import { loginPath } from './admin-routes';
import { SessionService } from './session.service';

/** Signs the administrator out from anywhere in the panel, asking first when a form has unsaved changes. */
@Injectable({ providedIn: 'root' })
export class SignOutService {
  private readonly session = inject(SessionService);
  private readonly unsavedChanges = inject(UnsavedChangesService);
  private readonly router = inject(Router);
  private readonly isBusy = signal(false);

  /** Whether the session is being closed, so the button waits. */
  readonly isSigningOut = this.isBusy.asReadonly();

  /** Closes the session and goes to the sign-in page, unless the administrator prefers to keep editing. */
  async signOut(): Promise<void> {
    if (!(await this.unsavedChanges.confirmLeave())) {
      return;
    }
    this.isBusy.set(true);
    try {
      await this.session.logout();
    } finally {
      this.isBusy.set(false);
      await this.router.navigateByUrl(loginPath);
    }
  }
}
