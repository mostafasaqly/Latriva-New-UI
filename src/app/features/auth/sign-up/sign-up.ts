import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoDirective, translateSignal } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import { homeAfterSignIn, Role } from '@core/auth/role';
import { PASSWORD_MIN_LENGTH } from '@core/auth/password';
import { Button } from '@shared/components/button/button';
import { Choice, ChoiceGroup } from '@shared/components/choice-group/choice-group';
import { PasswordInput } from '@shared/components/password-input/password-input';

type SignUpRole = Extract<Role, 'student' | 'teacher' | 'parent'>;

/** Sign up form (Stitch: "Sign Up"). Rendered inside AuthLayout. */
@Component({
  selector: 'app-sign-up',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslocoDirective,
    Button,
    ChoiceGroup,
    PasswordInput,
  ],
  templateUrl: './sign-up.html',
  styleUrls: ['../auth-form.scss', './sign-up.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignUp {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly minLength = PASSWORD_MIN_LENGTH;
  protected readonly submitted = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    role: ['student' as SignUpRole],
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(PASSWORD_MIN_LENGTH)]],
    terms: [false, Validators.requiredTrue],
  });

  // Keys are relative to the `auth` scope provided by AuthLayout.
  private readonly roleLabels = {
    student: translateSignal('signUp.roles.student'),
    teacher: translateSignal('signUp.roles.teacher'),
    parent: translateSignal('signUp.roles.parent'),
  };

  protected readonly roles = computed<Choice<SignUpRole>[]>(() => [
    { value: 'student', label: this.roleLabels.student(), icon: 'user' },
    { value: 'teacher', label: this.roleLabels.teacher(), icon: 'book-open' },
    { value: 'parent', label: this.roleLabels.parent(), icon: 'family' },
  ]);

  /** Errors show once a field was left, or after the first submit. */
  protected showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Once the errors are rendered, take the user to the first one.
      afterNextRender(
        () => this.host.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
        { injector: this.injector },
      );
      return;
    }
    const { role, name, email } = this.form.getRawValue();
    this.auth.signIn({ id: crypto.randomUUID(), name: name.trim(), email: email.trim(), role });
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    void this.router.navigateByUrl(homeAfterSignIn(role, returnUrl));
  }
}
