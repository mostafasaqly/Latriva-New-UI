import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';

export type SectionTint = 'indigo' | 'emerald' | 'amber' | 'brand';

/**
 * One block of the revision sheet: a card with an icon tile and a title, content projected.
 * `tint="brand"` is the solid indigo card (Quick Recap). Give the host an `id` for the outline.
 */
@Component({
  selector: 'article[appReviewSection]',
  imports: [Icon],
  template: `
    <h3 class="head" [id]="headingId()">
      <span class="tile"><app-icon [name]="icon()" [filled]="filled()" [size]="16" /></span>
      {{ heading() }}
    </h3>
    <ng-content />
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: 24px;
      scroll-margin-top: calc(var(--app-topbar-height) + 24px);

      &:focus {
        outline: none;
      }

      @container page (width < 640px) {
        padding: 16px;
      }
    }

    .head {
      @include mx.type(base, bold);
      display: flex;
      align-items: center;
      gap: 12px;
      letter-spacing: -0.025em;
      color: var(--color-text);
    }

    .tile {
      @include mx.icon-tile(28px, var(--radius-input));
      border: 1px solid var(--tint-border);
      background: var(--tint-bg);
      color: var(--tint-ink);
    }

    :host(.tint-indigo) {
      --tint-bg: var(--tint-indigo-bg);
      --tint-border: var(--tint-indigo-border);
      --tint-ink: var(--color-primary);
    }

    :host(.tint-emerald) {
      --tint-bg: var(--tint-emerald-bg);
      --tint-border: var(--tint-emerald-border);
      --tint-ink: var(--color-success-strong);
    }

    :host(.tint-amber) {
      --tint-bg: var(--tint-amber-bg);
      --tint-border: var(--tint-amber-border);
      --tint-ink: var(--color-warning-strong);
    }

    /* Solid indigo card (Quick Recap). */
    :host(.tint-brand) {
      gap: 12px;
      border-color: transparent;
      background: var(--color-primary);
      box-shadow: var(--shadow-brand);
      color: var(--color-text-inverse-muted);
      print-color-adjust: exact;

      .head {
        gap: 10px;
        color: var(--color-text-inverse);
      }

      .tile {
        border: 0;
        background: rgb(255 255 255 / 20%);
        color: var(--color-text-inverse);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'card',
    tabindex: '-1',
    '[attr.id]': 'id()',
    '[class]': '"tint-" + tint()',
    '[attr.aria-labelledby]': 'headingId()',
  },
})
export class ReviewSection {
  readonly id = input.required<string>();
  readonly heading = input.required<string>();
  readonly icon = input.required<IconName>();
  readonly filled = input(false);
  readonly tint = input<SectionTint>('indigo');

  protected readonly headingId = computed(() => this.id() + '-title');
}
