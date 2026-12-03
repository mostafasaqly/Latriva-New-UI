import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface DonutSegment {
  readonly value: number;
  /** Any CSS colour, usually a token: `var(--color-primary)`. */
  readonly color: string;
}

const RADIUS = 38;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Ring chart with a big figure in the middle (Stitch admin "Subscriptions · Users by plan").
 * Decorative: the page lists the same numbers as text next to it.
 */
@Component({
  selector: 'app-donut',
  template: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="track" cx="50" cy="50" [attr.r]="radius" />
      @for (arc of arcs(); track $index) {
        <circle
          cx="50"
          cy="50"
          [attr.r]="radius"
          [style.stroke]="arc.color"
          [attr.stroke-dasharray]="arc.length + ' ' + circumference"
          [attr.stroke-dashoffset]="-arc.start"
        />
      }
    </svg>
    <p class="center">
      <span class="center__value">{{ value() }}</span>
      <span class="center__label">{{ label() }}</span>
    </p>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      position: relative;
      display: grid;
      place-items: center;
      width: var(--donut-size, 160px);
      aspect-ratio: 1;
    }

    svg {
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }

    :host-context([dir='rtl']) svg {
      transform: rotate(-90deg) scaleY(-1);
    }

    circle {
      fill: none;
      stroke-width: 15;
    }

    .track {
      stroke: var(--color-surface-sunken);
    }

    .center {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .center__value {
      @include mx.type(2xl, bold);
      color: var(--color-text);
    }

    .center__label {
      @include mx.type(xs, medium);
      color: var(--color-text-subtle);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Donut {
  readonly segments = input.required<readonly DonutSegment[]>();
  readonly value = input.required<string>();
  readonly label = input('');

  protected readonly radius = RADIUS;
  protected readonly circumference = CIRCUMFERENCE;

  protected readonly arcs = computed(() => {
    const segments = this.segments();
    const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
    let start = 0;
    return segments.map((s) => {
      const length = (s.value / total) * CIRCUMFERENCE;
      const arc = { color: s.color, start, length };
      start += length;
      return arc;
    });
  });
}
