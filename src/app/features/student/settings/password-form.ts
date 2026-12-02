import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { PASSWORD_MIN_LENGTH } from '@core/auth/password';
import { Button } from '@shared/components/button/button';
import { PasswordInput } from '@shared/components/password-input/password-input';

type Field = 'current' | 'next' | 'confirm';

/** Current, new and repeated password. TEMPORARY: no API yet, so saving only reports success. */
@Component({
  selector: 'app-password-form',
  imports: [ReactiveFormsModule, TranslocoDirective, Button, PasswordInput],
  templateUrl: './password-form.html',
  styleUrl: './settings-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordForm {
  readonly done = output<boolean>();

  protected readonly minLength = PASSWORD_MIN_LENGTH;
  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      current: ['', Validators.required],
      next: ['', [Validators.required, Validators.minLength(PASSWORD_MIN_LENGTH)]],
      confirm: ['', Validators.required],
    },
    { validators: matchPasswords },
  );

  protected error(name: Field): string | null {
    const control = this.form.controls[name];
    if (!control.touched) return null;
    if (control.hasError('required')) return 'required';
    if (control.hasError('minlength')) return 'minLength';
    if (name === 'confirm' && this.form.hasError('mismatch')) return 'mismatch';
    return null;
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.done.emit(true);
  }
}

function matchPasswords(group: AbstractControl): ValidationErrors | null {
  const { next, confirm } = group.value as { next: string; confirm: string };
  return confirm && next !== confirm ? { mismatch: true } : null;
}
