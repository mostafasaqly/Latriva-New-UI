import { ChangeDetectionStrategy, Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { Icon } from '../icon/icon';

/**
 * Password field with a show/hide toggle. Works with reactive forms:
 *   <app-password-input inputId="password" formControlName="password" />
 */
@Component({
  selector: 'app-password-input',
  imports: [TranslocoDirective, Icon],
  template: `
    <input
      class="input"
      [class.is-invalid]="invalid()"
      [id]="inputId()"
      [type]="visible() ? 'text' : 'password'"
      [placeholder]="placeholder()"
      [attr.autocomplete]="autocomplete()"
      [attr.aria-describedby]="describedBy() || null"
      [attr.aria-invalid]="invalid()"
      [value]="value()"
      [disabled]="disabled()"
      (input)="onInput($event)"
      (blur)="onTouched()"
    />
    <button
      *transloco="let t"
      type="button"
      class="toggle"
      [attr.aria-label]="t(visible() ? 'form.hidePassword' : 'form.showPassword')"
      [attr.aria-pressed]="visible()"
      (click)="visible.set(!visible())"
    >
      <app-icon [name]="visible() ? 'eye' : 'eye-off'" [strokeWidth]="1.8" />
    </button>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
    }

    .input {
      padding-inline-end: 44px;
    }

    .toggle {
      position: absolute;
      inset-block: 0;
      inset-inline-end: 0;
      display: flex;
      align-items: center;
      padding-inline: 12px 14px;
      border: 0;
      background: none;
      color: var(--color-text-subtle);
      transition: color var(--duration-fast) var(--ease-standard);

      &:hover {
        color: var(--color-text-secondary);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PasswordInput), multi: true },
  ],
})
export class PasswordInput implements ControlValueAccessor {
  readonly inputId = input.required<string>();
  readonly placeholder = input('');
  readonly autocomplete = input<'current-password' | 'new-password'>('current-password');
  readonly describedBy = input<string>();
  readonly invalid = input(false);

  protected readonly visible = signal(false);
  protected readonly value = signal('');
  protected readonly disabled = signal(false);

  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  protected onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.value.set(value);
    this.onChange(value);
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
}
