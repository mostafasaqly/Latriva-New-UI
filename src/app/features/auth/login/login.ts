import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  isDevMode,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import { homeAfterSignIn, mockRoleFor, Role, ROLES } from '@core/auth/role';
import { environment } from '../../../../environments/environment';
import { Button } from '@shared/components/button/button';
import { PasswordInput } from '@shared/components/password-input/password-input';

/** Log in form (Stitch: "Log in & Sign up"). Rendered inside AuthLayout. */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, TranslocoDirective, Button, PasswordInput],
  templateUrl: './login.html',
  styleUrls: ['../auth-form.scss', './login.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  /** One-click sign-in per role (dev builds and the hosted demo). */
  protected readonly devMode = isDevMode() || environment.demoLogin;
  protected readonly roles = ROLES;
  protected readonly submitted = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      afterNextRender(
        () => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
        { injector: this.injector },
      );
      return;
    }
    // No auth API yet: accept any password and guess the role from the email.
    const email = this.form.controls.email.value.trim();
    const role = mockRoleFor(email);
    this.enter(role, { id: `local-${email}`, name: email.split('@')[0], email, role });
  }

  protected signInAs(role: Role): void {
    this.enter(role, { id: `dev-${role}`, name: `Demo ${role}`, email: `${role}@example.com`, role });
  }

  private enter(role: Role, user: Parameters<AuthService['signIn']>[0]): void {
    this.auth.signIn(user);
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    void this.router.navigateByUrl(homeAfterSignIn(role, returnUrl));
  }
}
