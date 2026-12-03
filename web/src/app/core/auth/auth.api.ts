import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CurrentAdmin, LoginRequest } from '../api/api-models';

const authPath = '/api/auth';

/** Sign in, sign out and ask who is signed in. The session lives in an HttpOnly cookie the browser handles. */
@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);

  /** Starts a session; fails with InvalidCredentials (401) or TooManyLoginAttempts (429). */
  login(credentials: LoginRequest): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${authPath}/login`, credentials));
  }

  /** Ends the current session. */
  logout(): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${authPath}/logout`, null));
  }

  /** The administrator of the current session; fails with 401 when there is none. */
  currentAdmin(): Promise<CurrentAdmin> {
    return firstValueFrom(this.http.get<CurrentAdmin>(`${authPath}/me`));
  }
}
