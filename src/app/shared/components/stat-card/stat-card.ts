import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../icon/icon';
import { IconName } from '../icon/icons';
import { Tone } from '../../utils/tone';

/**
 * KPI card: tinted icon + label, a big value, then an optional trend line or projected extra
 * (e.g. streak dots). `layout="inline"`: icon on the side, label above a smaller value.
 *   <app-stat-card icon="target" tone="accent" label="Average score" value="82%" trend="+4%" />
 */
@Component({
  selector: 'app-stat-card',
  imports: [Icon],
  template: `
    <div class="head">
      <span class="icon-tile" [class]="'tone-' + tone()">
        <app-icon [name]="icon()" [filled]="filledIcon()" />
      </span>
      <span class="label">{{ label() }}</span>
    </div>
    <p class="value">
      {{ value() }}
      @if (unit()) {
        <span class="unit">{{ unit() }}</span>
      }
    </p>
    @if (trend()) {
      <p class="trend" [class.is-down]="trendDown()">{{ trend() }}</p>
    }
    <ng-content />
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 20px;
    }

    .head {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .label {
      @include mx.type(xs, semibold);
      color: var(--color-text-secondary);
    }

    .value {
      display: flex;
      align-items: baseline;
      gap: 6px;
      padding-top: 4px;
      font-size: var(--text-3xl);
      line-height: 36px;
      font-weight: var(--weight-extrabold);
      letter-spacing: -0.025em;
      color: var(--color-text);
    }

    .unit {
      @include mx.type(xs, medium);
      letter-spacing: normal;
      color: var(--color-text-muted);
    }

    .trend {
      @include mx.type(xs, medium);
      padding-top: 2px;
      color: var(--color-success-strong);

      &.is-down {
        color: var(--color-danger-strong);
      }
    }

    /* Inline: [icon] label / value, in one row. */
    :host(.stat--inline) {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: center;
      column-gap: 16px;
      row-gap: 2px;
      padding: 16px;

      .head {
        display: contents;
      }

      .icon-tile {
        grid-row: span 2;
        width: 44px;
        height: 44px;
      }

      .label {
        align-self: end;
        font-weight: var(--weight-medium);
        color: var(--color-text-muted);
      }

      .value {
        align-self: start;
        grid-column: 2;
        padding-top: 0;
        font-size: var(--text-2xl);
        line-height: var(--leading-2xl);
        font-weight: var(--weight-bold);
        letter-spacing: normal;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card', '[class.stat--inline]': "layout() === 'inline'" },
})
export class StatCard {
  readonly icon = input.required<IconName>();
  readonly filledIcon = input(false);
  readonly tone = input<Tone>('primary');
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly unit = input<string>();
  readonly trend = input<string>();
  readonly trendDown = input(false);
  readonly layout = input<'stacked' | 'inline'>('stacked');
}
