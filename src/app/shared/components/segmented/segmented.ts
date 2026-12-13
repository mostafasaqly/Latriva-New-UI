import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface SegmentedItem {
  readonly value: string;
  readonly label: string;
  /** When set, the item is a link (e.g. Log in / Sign up) and its state follows the URL. */
  readonly link?: string;
}

/**
 * Pill-shaped segmented control. Two modes:
 * - links: items have `link`; the active item follows the router.
 * - buttons: bind `[value]` and listen to `(valueChange)`.
 */
@Component({
  selector: 'app-segmented',
  imports: [RouterLink, RouterLinkActive],
  template: `
    @for (item of items(); track item.value) {
      @if (item.link) {
        <a
          class="segment"
          [routerLink]="item.link"
          routerLinkActive="is-active"
          ariaCurrentWhenActive="page"
          queryParamsHandling="preserve"
        >
          {{ item.label }}
        </a>
      } @else {
        <button
          type="button"
          class="segment"
          [class.is-active]="item.value === value()"
          [attr.aria-pressed]="item.value === value()"
          (click)="valueChange.emit(item.value)"
        >
          {{ item.label }}
        </button>
      }
    }
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-shrink: 0;
      max-width: 100%;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 6px;
      border-radius: var(--radius-lg);
      background: var(--color-surface-sunken);
    }

    .segment {
      @include mx.type(sm, semibold);
      flex: 1 0 auto;
      padding: 8px 16px;
      white-space: nowrap;
      border: 0;
      border-radius: var(--radius-md);
      background: transparent;
      text-align: center;
      color: var(--color-text-secondary);
      transition:
        background-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard);

      &:hover {
        color: var(--color-text);
      }

      &.is-active {
        background: var(--color-surface);
        box-shadow: var(--shadow-sm);
        color: var(--color-primary);
        cursor: default;
      }
    }

    /* Compact variant (filters inside cards). */
    :host(.seg--sm) {
      padding: 4px;
      border-radius: var(--radius-md);

      .segment {
        @include mx.type(xs, semibold);
        flex: none;
        padding: 6px 14px;
        white-space: nowrap;
        border-radius: var(--radius-input);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.seg--sm]': "size() === 'sm'" },
})
export class Segmented {
  readonly size = input<'md' | 'sm'>('md');
  readonly items = input.required<readonly SegmentedItem[]>();
  readonly value = input<string>();
  readonly valueChange = output<string>();
}
