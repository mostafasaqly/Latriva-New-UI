import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export interface TabItem {
  readonly value: string;
  readonly label: string;
  readonly count?: number;
}

/**
 * Underlined tabs with an optional count pill (Stitch admin "Users" / "Link requests").
 * The tabs filter one panel: give its id as `controls`. Arrow keys move between tabs.
 *   <app-tabs [items]="…" [(value)]="tab" controls="users-panel" [label]="…" />
 */
@Component({
  selector: 'app-tabs',
  template: `
    <div class="tabs" role="tablist" [attr.aria-label]="label()" (keydown)="onKey($event)">
      @for (item of items(); track item.value) {
        <button
          type="button"
          role="tab"
          class="tab"
          [id]="controls() + '-tab-' + item.value"
          [class.is-active]="item.value === value()"
          [attr.aria-selected]="item.value === value()"
          [attr.aria-controls]="controls()"
          [tabIndex]="item.value === value() ? 0 : -1"
          (click)="value.set(item.value)"
        >
          {{ item.label }}
          @if (item.count !== undefined) {
            <span class="tab__count">{{ item.count }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: block;
      min-width: 0;
    }

    .tabs {
      display: flex;
      gap: 32px;
      overflow-x: auto;
      border-bottom: 1px solid var(--color-border);
      scrollbar-width: none;

      @media (width < 480px) {
        gap: 20px;
      }
    }

    .tab {
      @include mx.type(sm, medium);
      display: flex;
      flex: none;
      align-items: center;
      gap: 8px;
      margin-bottom: -1px;
      padding-bottom: 12px;
      border-bottom: 2px solid transparent;
      color: var(--color-text-secondary);

      &:hover {
        color: var(--color-text);
      }

      &.is-active {
        border-bottom-color: var(--color-primary);
        font-weight: var(--weight-semibold);
        color: var(--color-primary);
      }
    }

    .tab__count {
      @include mx.type(xs, medium);
      min-width: 22px;
      padding: 1px 8px;
      border-radius: var(--radius-pill);
      background: var(--color-surface-sunken);
      color: var(--color-text-secondary);

      .is-active & {
        font-weight: var(--weight-bold);
        background: var(--color-primary-soft);
        color: var(--color-primary);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tabs {
  readonly items = input.required<readonly TabItem[]>();
  readonly value = model.required<string>();
  /** Id of the panel the tabs filter. */
  readonly controls = input.required<string>();
  readonly label = input.required<string>();

  protected onKey(event: KeyboardEvent): void {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const items = this.items();
    const rtl = getComputedStyle(event.currentTarget as Element).direction === 'rtl';
    const index = items.findIndex((i) => i.value === this.value());
    const step = (event.key === 'ArrowRight') !== rtl ? 1 : -1;
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? items.length - 1
          : (index + step + items.length) % items.length;
    this.value.set(items[next].value);
    const tabs = (event.currentTarget as Element).querySelectorAll<HTMLElement>('[role="tab"]');
    tabs[next]?.focus();
  }
}
