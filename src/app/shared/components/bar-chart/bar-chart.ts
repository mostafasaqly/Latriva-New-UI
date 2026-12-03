import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface BarDatum {
  readonly label: string;
  readonly value: number;
  /** Text above the bar instead of the raw value, e.g. "$55k". */
  readonly display?: string;
}

/**
 * Small column chart (Stitch "Weekly progress"): value above each bar, label below,
 * one highlighted bar and an optional dashed goal line; hovering a bar shows its label and value.
 * Values are visible text, so the
 * chart reads fine with a screen reader; `ariaLabel` names it.
 */
@Component({
  selector: 'app-bar-chart',
  template: `
    <div class="plot">
      <div class="area" aria-hidden="true">
        @if (goal(); as goal) {
          <div class="goal" [style.bottom.%]="(goal / scale()) * 100">
            @if (goalLabel()) {
              <span class="goal__label" [class.is-start]="goalAtStart()">{{ goalLabel() }}</span>
            }
          </div>
        }
      </div>
      @for (bar of data(); track $index) {
        <div class="col">
          <span
            class="bar"
            [class.is-highlighted]="$index === highlightIndex()"
            [style.height.%]="(bar.value / scale()) * 100"
          >
            <span class="value">{{ bar.display ?? bar.value }}</span>
            <span class="tip" aria-hidden="true"
              >{{ bar.label }} · {{ bar.display ?? bar.value }}</span
            >
          </span>
        </div>
      }
    </div>
    <div class="labels" aria-hidden="true">
      @for (bar of data(); track $index) {
        <span>{{ bar.label }}</span>
      }
    </div>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      --bar-gap: 12px;
      display: block;
      padding-top: 24px;
    }

    .plot,
    .labels {
      display: grid;
      grid-auto-columns: minmax(0, 1fr);
      grid-auto-flow: column;
      gap: var(--bar-gap);
    }

    // The plot keeps room on top for the value labels; bars and the goal line share the
    // area below it, so both are drawn to the same scale.
    .plot {
      position: relative;
      height: var(--chart-height, 150px);
      padding-top: 24px;
    }

    .area {
      position: absolute;
      inset: 24px 0 0;
      pointer-events: none;
    }

    .col {
      display: flex;
      align-items: flex-end;
      justify-content: center;
      height: 100%;
    }

    .value {
      @include mx.type(2xs, semibold);
      position: absolute;
      bottom: calc(100% + 6px);
      inset-inline: 0;
      z-index: 2; // above the goal line
      width: fit-content;
      margin-inline: auto;
      padding-inline: 2px;
      background: var(--color-surface);
      text-align: center;
      color: var(--color-text-secondary);
    }

    .bar {
      position: relative;
      width: 100%;
      max-width: 42px;
      min-height: 4px;
      border-radius: var(--radius-input) var(--radius-input) 0 0;
      background: var(--bar-color, var(--color-primary-soft-border));
    }

    .bar.is-highlighted,
    :host(.bars--solid) .bar {
      background: var(--color-primary);
    }

    /* Hover: the bar darkens and its label + value replace the value text. */
    .tip {
      @include mx.chart-tip;
      bottom: calc(100% + 4px);
    }

    .col:hover {
      .bar:not(.is-highlighted) {
        background: var(--bar-hover-color, var(--color-primary-accent));
      }

      .bar.is-highlighted,
      :host(.bars--solid) & .bar {
        background: var(--color-primary-hover);
      }

      .value {
        visibility: hidden;
      }

      .tip {
        @include mx.chart-tip-visible;
      }
    }

    .goal {
      position: absolute;
      inset-inline: 0;
      z-index: 1;
      border-top: 1px dashed var(--color-highlight);
      pointer-events: none;
    }

    .goal__label {
      position: absolute;
      bottom: 2px;
      inset-inline-end: 0;
      padding-inline-start: 4px;
      font-size: 10px;
      line-height: 14px;
      font-weight: var(--weight-semibold);
      background: var(--color-surface);
      color: var(--color-warning-strong);
    }

    .goal__label.is-start {
      inset-inline: 0 auto;
      padding-inline: 0 4px;
    }

    .labels {
      margin-top: 8px;
      text-align: center;

      span {
        @include mx.type(xs, medium);
        color: var(--color-text-subtle);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'figure', '[attr.aria-label]': 'ariaLabel()', '[class.bars--solid]': 'solid()' },
})
export class BarChart {
  readonly data = input.required<readonly BarDatum[]>();
  /** Index of the emphasised bar (e.g. today). Defaults to the last one. */
  readonly highlight = input<number>();
  /** Every bar in the solid colour (totals where no single day stands out). */
  readonly solid = input(false);
  readonly goal = input<number>();
  readonly goalLabel = input<string>();
  readonly ariaLabel = input.required<string>();

  /** Goal label goes on the side whose edge bar is lower, so it never hides a value. */
  protected readonly goalAtStart = computed(() => {
    const bars = this.data();
    return bars.length > 0 && bars[0].value < bars[bars.length - 1].value;
  });

  protected readonly highlightIndex = computed(() => this.highlight() ?? this.data().length - 1);
  /** Top of the scale: the largest bar or the goal, whichever is higher. */
  protected readonly scale = computed(() =>
    Math.max(1, this.goal() ?? 0, ...this.data().map((bar) => bar.value)),
  );
}
