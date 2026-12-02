import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

/**
 * "Forgot password?" from Log in. Stitch has no screen for it, so it reuses the Log in frame.
 * TEMPORARY: no API yet; sending only shows the confirmation. The message never says whether
 * the email has an account (no account discovery).
 */
@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink, TranslocoDirective, Button, Icon],
  templateUrl: './forgot-password.html',
  styleUrls: ['../auth-form.scss', './forgot-password.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPassword {
  protected readonly sentTo = signal<string | null>(null);
  protected readonly resent = signal(false);
  protected readonly submitted = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    // Prefilled with what was typed on Log in.
    email: [
      inject(ActivatedRoute).snapshot.queryParamMap.get('email') ?? '',
      [Validators.required, Validators.email],
    ],
  });

  protected showError(): boolean {
    const control = this.form.controls.email;
    return control.invalid && (control.touched || this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;
    this.resent.set(false);
    this.sentTo.set(this.form.getRawValue().email.trim());
  }

  protected resend(): void {
    this.resent.set(true);
  }

  protected editEmail(): void {
    this.sentTo.set(null);
    this.submitted.set(false);
  }
}
