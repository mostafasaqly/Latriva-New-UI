import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '@shared/components/icon/icon';

/** Amber "🔥 12-day streak" pill of the Daily Review top bar; on phones only "🔥 12" shows. */
@Component({
  selector: 'app-streak-pill',
  imports: [Icon],
  template: `
    <app-icon name="flame" [filled]="true" [size]="16" />
    <span class="full">{{ label() }}</span>
    <span class="short" aria-hidden="true">{{ days() }}</span>
  `,
  styles: `
    @use 'breakpoints' as bp;
    @use 'mixins' as mx;

    :host {
      @include mx.type(sm, semibold);
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      border: 1px solid color-mix(in srgb, var(--color-highlight-border) 40%, transparent);
      border-radius: var(--radius-pill);
      background: color-mix(in srgb, var(--color-highlight-soft) 70%, transparent);
      color: var(--color-highlight-ink);
      white-space: nowrap;

      @include bp.down(sm) {
        gap: 4px;
        padding: 8px 12px;
      }
    }

    .short {
      display: none;
    }

    @include bp.down(sm) {
      .full {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }

      .short {
        display: inline;
      }
    }

    app-icon {
      color: var(--color-warning);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StreakPill {
  readonly label = input.required<string>();
  readonly days = input.required<number>();
}
