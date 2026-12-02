import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Icon } from '@shared/components/icon/icon';

/**
 * One answer of a multiple-choice question: letter tile, text and a round mark. Wraps a real
 * radio (visually hidden) so arrow keys and screen readers work as a radio group.
 */
@Component({
  selector: 'label[appAnswerOption]',
  imports: [Icon],
  template: `
    <input
      type="radio"
      class="visually-hidden"
      [name]="name()"
      [checked]="selected()"
      (change)="picked.emit()"
    />
    <span class="letter" aria-hidden="true">{{ letter() }}</span>
    <span class="text" dir="auto">{{ text() }}</span>
    <span class="mark" aria-hidden="true">
      @if (selected()) {
        <app-icon name="check" [size]="14" [strokeWidth]="3" />
      }
    </span>
  `,
  styles: `
    @use 'breakpoints' as bp;
    @use 'mixins' as mx;

    :host {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      cursor: pointer;
      transition:
        border-color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);

      &:hover {
        border-color: var(--color-border-strong);
        background: var(--color-surface-muted);
      }

      &:has(:focus-visible) {
        outline: 2px solid var(--color-primary-accent);
        outline-offset: 2px;
      }

      @include bp.down(sm) {
        gap: 12px;
        padding: 14px;
      }
    }

    :host(.is-selected) {
      border-color: var(--color-primary);
      background: color-mix(in srgb, var(--color-primary-soft) 50%, var(--color-surface));
      box-shadow: inset 0 0 0 1px var(--color-primary);
    }

    .letter {
      @include mx.type(sm, semibold);
      display: grid;
      flex: none;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: var(--radius-md);
      background: var(--color-surface-sunken);
      color: var(--color-text-body);

      :host(.is-selected) & {
        background: var(--color-primary);
        color: var(--color-text-inverse);
      }
    }

    .text {
      flex: 1;
      min-width: 0;
      font-size: 17px;
      font-weight: var(--weight-medium);
      color: var(--color-text-strong);

      :host(.is-selected) & {
        font-weight: var(--weight-semibold);
        color: var(--color-text);
      }

      @include bp.down(sm) {
        @include mx.type(base, medium);
      }
    }

    .mark {
      display: grid;
      flex: none;
      place-items: center;
      width: 24px;
      height: 24px;
      border: 2px solid var(--color-border-strong);
      border-radius: 50%;
      color: var(--color-text-inverse);

      :host(.is-selected) & {
        border-color: var(--color-primary);
        background: var(--color-primary);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-selected]': 'selected()' },
})
export class AnswerOption {
  readonly letter = input.required<string>();
  readonly text = input.required<string>();
  /** Radio group name (one per question). */
  readonly name = input.required<string>();
  readonly selected = input(false);
  readonly picked = output<void>();
}
