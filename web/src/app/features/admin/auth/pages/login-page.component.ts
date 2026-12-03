import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { returnUrlParam, safeReturnUrl } from '../../../../core/auth/admin-routes';
import { SessionService } from '../../../../core/auth/session.service';
import { errorMessagesOf } from '../../../../core/errors/error-messages';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CheckboxComponent } from '../../../../shared/ui/checkbox/checkbox.component';
import { TextFieldComponent } from '../../../../shared/ui/text-field/text-field.component';

interface LoginForm {
  email: string;
  password: string;
  rememberMe: boolean;
}

/** Sign-in page of the panel, with "Recordarme" and clear messages for wrong credentials and too many attempts. */
@Component({
  selector: 'app-login-page',
  imports: [FormField, FormRoot, ButtonComponent, CheckboxComponent, TextFieldComponent],
  templateUrl: './login-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly returnUrl = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(
      map((params) => safeReturnUrl(params.get(returnUrlParam))),
    ),
    { initialValue: safeReturnUrl(null) },
  );

  private readonly model = signal<LoginForm>({ email: '', password: '', rememberMe: false });

  protected readonly loginForm = form(
    this.model,
    (path) => {
      required(path.email, { message: 'Escribe tu correo.' });
      email(path.email, { message: 'Ese correo no parece válido.' });
      required(path.password, { message: 'Escribe tu contraseña.' });
    },
    { submission: { action: () => this.signIn() } },
  );

  protected readonly errorMessage = signal<string | null>(null);
  protected readonly isSubmitting = computed(() => this.loginForm().submitting());

  private async signIn(): Promise<undefined> {
    this.errorMessage.set(null);
    try {
      await this.session.login(this.model());
      await this.router.navigateByUrl(this.returnUrl());
    } catch (error: unknown) {
      this.errorMessage.set(errorMessagesOf(error)[0]?.message ?? null);
    }
    return undefined;
  }
}
