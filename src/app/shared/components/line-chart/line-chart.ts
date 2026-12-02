import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface LinePoint {
  readonly label: string;
  readonly value: number;
}

let nextId = 0;

/**
 * Line chart with a soft area (Stitch "Learning progress"): y ticks, an optional dashed goal
 * line, and the latest value in a pill at the end. Time runs with the reading direction.
 * The values are also listed for screen readers.
 */
@Component({
  selector: 'app-line-chart',
  templateUrl: './line-chart.html',
  styleUrl: './line-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'figure',
    '[attr.aria-label]': 'ariaLabel()',
    // Long series show every other date; narrow charts halve that again.
    '[class.is-long]': 'data().length > 8',
  },
})
export class LineChart {
  readonly data = input.required<readonly LinePoint[]>();
  readonly min = input(0);
  readonly max = input(100);
  readonly ticks = input<readonly number[]>([]);
  readonly goal = input<number>();
  readonly goalLabel = input<string>();
  readonly suffix = input('%');
  readonly ariaLabel = input.required<string>();

  protected readonly gradientId = `line-chart-area-${nextId++}`;

  /** Bottom offset (0–100) of a value. */
  protected y(value: number): number {
    const min = this.min();
    return ((Math.min(this.max(), Math.max(min, value)) - min) / (this.max() - min)) * 100;
  }

  protected readonly points = computed(() => {
    const data = this.data();
    const step = data.length > 1 ? 98 / (data.length - 1) : 0;
    return data.map((point, i) => ({ ...point, x: 2 + i * step, y: this.y(point.value) }));
  });

  protected readonly last = computed(() => this.points().at(-1));

  protected readonly line = computed(() =>
    this.points()
      .map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${100 - p.y}`)
      .join(' '),
  );

  protected readonly area = computed(() => {
    const points = this.points();
    if (!points.length) return '';
    return `${this.line()} L ${points.at(-1)!.x} 100 L ${points[0].x} 100 Z`;
  });
}
