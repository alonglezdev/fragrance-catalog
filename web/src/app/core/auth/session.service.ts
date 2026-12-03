import { computed, inject, Injectable, signal } from '@angular/core';
import { CurrentAdmin, LoginRequest } from '../api/api-models';
import { isUnauthorized } from '../errors/api-error';
import { AuthApi } from './auth.api';

/** Whether there is an admin session: unknown until the API is asked, then signed in or not. */
export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous';

/**
 * Session of the admin panel. The cookie is HttpOnly, so the panel cannot read it: the state comes from the API, asking
 * GET /api/auth/me after a reload and updating after a sign in, a sign out or any 401.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly authApi = inject(AuthApi);
  private readonly currentStatus = signal<SessionStatus>('unknown');
  private readonly currentAdmin = signal<CurrentAdmin | null>(null);
  private pendingCheck: Promise<boolean> | null = null;

  /** Whether there is a session, as far as the panel knows. */
  readonly status = this.currentStatus.asReadonly();
  /** Email of the signed-in administrator, or null. */
  readonly email = computed(() => this.currentAdmin()?.email ?? null);
  /** Name the panel greets the signed-in administrator with, or null when the account has none. */
  readonly name = computed(() => this.currentAdmin()?.name ?? null);
  /** Whether an administrator is signed in. */
  readonly isAuthenticated = computed(() => this.currentStatus() === 'authenticated');

  /** Resolves whether there is a session, asking the API only the first time. */
  ensureSession(): Promise<boolean> {
    if (this.currentStatus() !== 'unknown') {
      return Promise.resolve(this.isAuthenticated());
    }
    this.pendingCheck ??= this.loadCurrentAdmin().finally(() => (this.pendingCheck = null));
    return this.pendingCheck;
  }

  /** Signs in and loads who signed in. Errors of the API, such as wrong credentials, reach the caller. */
  async login(credentials: LoginRequest): Promise<void> {
    await this.authApi.login(credentials);
    this.currentStatus.set('authenticated');
    await this.loadCurrentAdmin();
  }

  /** Signs out. The local session ends even if the API cannot be reached. */
  async logout(): Promise<void> {
    try {
      await this.authApi.logout();
    } finally {
      this.clear();
    }
  }

  /** Forgets the session, as after a 401 from the API. */
  clear(): void {
    this.currentStatus.set('anonymous');
    this.currentAdmin.set(null);
  }

  private async loadCurrentAdmin(): Promise<boolean> {
    try {
      const admin = await this.authApi.currentAdmin();
      this.currentStatus.set('authenticated');
      this.currentAdmin.set(admin);
      return true;
    } catch (error: unknown) {
      if (!isUnauthorized(error)) {
        throw error;
      }
      this.clear();
      return false;
    }
  }
}
