import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Icon } from '../icon/icon';

/**
 * Horizontal progress of a wizard: numbered steps joined by lines. Finished steps show a check
 * and can be clicked to go back; the current one is outlined. On narrow widths only the
 * current step keeps its label.
 */
@Component({
  selector: 'app-stepper',
  imports: [Icon],
  template: `
    <ol class="steps">
      @for (label of steps(); track $index) {
        <li
          class="step"
          [class.is-done]="$index < current()"
          [class.is-current]="$index === current()"
          [attr.aria-current]="$index === current() ? 'step' : null"
        >
          @if ($index < current()) {
            <button type="button" class="step__item" (click)="select.emit($index)">
              <span class="step__dot"><app-icon name="check" [size]="16" [strokeWidth]="3" /></span>
              <span class="step__label">{{ label }}</span>
              <span class="visually-hidden">{{ doneLabel() }}</span>
            </button>
          } @else {
            <span class="step__item">
              <span class="step__dot">{{ $index + 1 }}</span>
              <span class="step__label">{{ label }}</span>
            </span>
          }
        </li>
      }
    </ol>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: block;
      container-type: inline-size;
    }

    .steps {
      display: flex;
      align-items: center;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .step {
      display: flex;
      flex: 1;
      align-items: center;
      min-width: 0;

      &:last-child {
        flex: none;
      }

      // Line to the next step; primary once this step is done.
      &:not(:last-child)::after {
        content: '';
        flex: 1;
        min-width: 12px;
        height: 2px;
        margin-inline: 20px;
        border-radius: 2px;
        background: var(--color-border);
      }

      &.is-done::after {
        background: var(--color-primary);
      }
    }

    .step__item {
      @include mx.type(sm, medium);
      display: flex;
      flex: none;
      align-items: center;
      gap: 12px;
      color: var(--color-text-muted);
    }

    button.step__item:hover .step__label {
      color: var(--color-primary);
    }

    .step__dot {
      @include mx.type(xs, bold);
      display: grid;
      flex: none;
      place-items: center;
      width: 28px;
      height: 28px;
      border: 1px solid var(--color-border-strong);
      border-radius: 50%;
      color: var(--color-text-subtle);
    }

    .is-current .step__item {
      font-weight: var(--weight-bold);
      color: var(--color-text);
    }

    .is-current .step__dot {
      border: 2px solid var(--color-primary);
      color: var(--color-primary);
    }

    .is-done .step__item {
      font-weight: var(--weight-semibold);
      color: var(--color-text);
    }

    .is-done .step__dot {
      border-color: var(--color-primary);
      background: var(--color-primary);
      color: var(--color-text-inverse);
    }

    @container (width < 560px) {
      // Steps size to their content so the current label never runs into the next dot.
      .step {
        flex: 1 1 auto;
      }

      .step:not(.is-current) .step__label {
        display: none;
      }

      .step:not(:last-child)::after {
        margin-inline: 8px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Stepper {
  /** Translated step names, in order. */
  readonly steps = input.required<readonly string[]>();
  /** Index of the current step (0-based). */
  readonly current = input(0);
  /** Screen-reader suffix for finished steps ("completed"). */
  readonly doneLabel = input('');
  /** A finished step was clicked. */
  readonly select = output<number>();
}
