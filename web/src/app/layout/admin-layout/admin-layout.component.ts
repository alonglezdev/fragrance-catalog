import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { loginPath } from '../../core/auth/admin-routes';
import { SessionService } from '../../core/auth/session.service';
import { adminSections } from './admin-navigation';

/**
 * Shell of the admin panel, made for a phone: a short header with sign out, the page, and a bottom bar with the six
 * sections. From medium screens up the sections move to a side bar.
 */
@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  host: { class: 'flex min-h-dvh flex-col bg-surface-light md:flex-row' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLayoutComponent {
  protected readonly session = inject(SessionService);
  private readonly router = inject(Router);

  protected readonly sections = adminSections;
  protected readonly isSigningOut = signal(false);

  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex, nofollow' });
  }

  protected async signOut(): Promise<void> {
    this.isSigningOut.set(true);
    try {
      await this.session.logout();
    } finally {
      this.isSigningOut.set(false);
      await this.router.navigateByUrl(loginPath);
    }
  }
}
