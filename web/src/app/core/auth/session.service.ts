import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { LoginRequest } from '../api/api-models';
import { ApiError } from '../errors/api-error';
import { AuthApi } from './auth.api';

/** Whether there is an admin session: unknown until the API is asked, then signed in or not. */
export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous';

const isUnauthorized = (error: unknown): boolean =>
  (error instanceof ApiError || error instanceof HttpErrorResponse) &&
  error.status === HttpStatusCode.Unauthorized;

/**
 * Session of the admin panel. The cookie is HttpOnly, so the panel cannot read it: the state comes from the API, asking
 * GET /api/auth/me after a reload and updating after a sign in, a sign out or any 401.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly authApi = inject(AuthApi);
  private readonly currentStatus = signal<SessionStatus>('unknown');
  private readonly currentEmail = signal<string | null>(null);
  private pendingCheck: Promise<boolean> | null = null;

  /** Whether there is a session, as far as the panel knows. */
  readonly status = this.currentStatus.asReadonly();
  /** Email of the signed-in administrator, or null. */
  readonly email = this.currentEmail.asReadonly();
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
    this.currentEmail.set(credentials.email);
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
    this.currentEmail.set(null);
  }

  private async loadCurrentAdmin(): Promise<boolean> {
    try {
      const admin = await this.authApi.currentAdmin();
      this.currentStatus.set('authenticated');
      this.currentEmail.set(admin.email);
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
