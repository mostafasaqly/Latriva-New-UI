import { ChangeDetectionStrategy, Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Icon } from '../icon/icon';
import { IconName } from '../icon/icons';

export interface Choice<T extends string = string> {
  readonly value: T;
  readonly label: string;
  readonly icon?: IconName;
}

/**
 * Single choice shown as a row of pill buttons (an accessible radio group).
 * Arrow keys move the selection, like native radios.
 *   <app-choice-group [choices]="roles" [ariaLabel]="…" formControlName="role" />
 */
@Component({
  selector: 'app-choice-group',
  imports: [Icon],
  template: `
    @for (choice of choices(); track choice.value; let i = $index) {
      <button
        type="button"
        role="radio"
        class="choice"
        [class.is-selected]="choice.value === value()"
        [attr.aria-checked]="choice.value === value()"
        [attr.tabindex]="choice.value === value() || (value() === null && i === 0) ? 0 : -1"
        [disabled]="disabled()"
        (click)="select(choice.value)"
        (keydown)="onKeydown($event, i)"
      >
        @if (choice.icon) {
          <app-icon [name]="choice.icon" [size]="14" />
        }
        {{ choice.label }}
      </button>
    }
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: grid;
      grid-template-columns: repeat(var(--choice-columns, 3), minmax(0, 1fr));
      gap: 8px;
    }

    .choice {
      @include mx.type(xs, semibold);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-width: 0;
      white-space: nowrap;
      // 36px tall like a 2px-bordered pill, so the row never jumps on select.
      padding: 9px 12px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      background: var(--color-surface);
      color: var(--color-text-secondary);
      transition:
        border-color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);

      app-icon {
        color: var(--color-text-subtle);
      }

      &:hover {
        border-color: var(--color-border-strong);
      }

      &.is-selected {
        // 2px border without shifting the content: 1px border + 1px inset ring.
        border-color: var(--color-primary);
        background: var(--color-primary-wash);
        box-shadow: inset 0 0 0 1px var(--color-primary);
        color: var(--color-primary-hover);

        app-icon {
          color: var(--color-primary);
        }
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'radiogroup', '[attr.aria-label]': 'ariaLabel()' },
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ChoiceGroup), multi: true },
  ],
})
export class ChoiceGroup implements ControlValueAccessor {
  readonly choices = input.required<readonly Choice[]>();
  readonly ariaLabel = input.required<string>();

  protected readonly value = signal<string | null>(null);
  protected readonly disabled = signal(false);

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  protected select(value: string): void {
    this.value.set(value);
    this.onChange(value);
    this.onTouched();
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    // In RTL the visual "right" is the previous item.
    const rtl = getComputedStyle(event.target as Element).direction === 'rtl';
    const horizontal = event.key === 'ArrowRight' || event.key === 'ArrowLeft';
    const delta = rtl && horizontal ? -step : step;
    const list = this.choices();
    const next = (index + delta + list.length) % list.length;
    this.select(list[next].value);
    const buttons = (event.currentTarget as HTMLElement).parentElement?.querySelectorAll('button');
    (buttons?.[next] as HTMLButtonElement | undefined)?.focus();
  }

  writeValue(value: string | null): void {
    this.value.set(value);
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
