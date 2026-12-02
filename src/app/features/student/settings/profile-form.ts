import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import { GRADES, StudentSettingsService } from '@core/data/student-settings.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

/** Name, email and grade, saved together. */
@Component({
  selector: 'app-profile-form',
  imports: [ReactiveFormsModule, TranslocoDirective, Button, Icon],
  templateUrl: './profile-form.html',
  styleUrl: './settings-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileForm {
  private readonly auth = inject(AuthService);
  private readonly settings = inject(StudentSettingsService);

  protected readonly grades = GRADES;
  protected readonly saved = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: [this.auth.user()?.name ?? '', Validators.required],
    email: [this.auth.user()?.email ?? '', [Validators.required, Validators.email]],
    grade: [this.settings.settings().grade],
  });

  constructor() {
    this.form.valueChanges.subscribe(() => this.saved.set(false));
  }

  protected showError(name: 'name' | 'email'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email, grade } = this.form.getRawValue();
    this.auth.updateProfile({ name: name.trim(), email: email.trim() });
    this.settings.update({ grade: Number(grade) });
    this.form.markAsPristine();
    this.saved.set(true);
  }
}
