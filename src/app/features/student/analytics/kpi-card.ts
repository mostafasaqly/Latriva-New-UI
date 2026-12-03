import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Sparkline } from '@shared/components/sparkline/sparkline';

/** Analytics KPI: label, big value with a sparkline, and the weekly change. */
@Component({
  selector: 'app-kpi-card',
  imports: [Sparkline],
  template: `
    <p class="label">{{ label() }}</p>
    <div class="row">
      <p class="value" [class.is-long]="long()">{{ value() }}</p>
      <app-sparkline [values]="trend()" [labels]="trendLabels()" />
    </div>
    <p class="delta"><span aria-hidden="true">↑</span> {{ delta() }}</p>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      min-height: 144px;
      padding: 20px;
    }

    .label {
      @include mx.type(xs, medium);
      color: var(--color-text-muted);
    }

    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .value {
      @include mx.type(3xl, bold);
      letter-spacing: -0.025em;
      white-space: nowrap;
      color: var(--color-text);

      &.is-long {
        @include mx.type(2xl, bold);
      }
    }

    .delta {
      @include mx.type(xs, semibold);
      color: var(--color-success-strong);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card' },
})
export class KpiCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly delta = input.required<string>();
  readonly trend = input.required<readonly number[]>();
  /** Each trend value as text, for the sparkline tooltip. */
  readonly trendLabels = input<readonly string[]>();
  /** Smaller value text, for durations ("24h 10m"). */
  readonly long = input(false);
}
