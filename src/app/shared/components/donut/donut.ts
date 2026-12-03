import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

export interface DonutSegment {
  readonly value: number;
  /** Any CSS colour, usually a token: `var(--color-primary)`. */
  readonly color: string;
  /** Shown in the middle while the segment is hovered, e.g. "3,100" over "Basic · 25%". */
  readonly label?: string;
  readonly display?: string;
}

const RADIUS = 38;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Ring chart with a big figure in the middle (Stitch admin "Subscriptions · Users by plan").
 * Hovering a segment puts its own figure and label in the middle. Decorative for screen
 * readers: the page lists the same numbers as text next to it.
 */
@Component({
  selector: 'app-donut',
  template: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="track" cx="50" cy="50" [attr.r]="radius" />
      @for (arc of arcs(); track $index) {
        <circle
          class="arc"
          cx="50"
          cy="50"
          [attr.r]="radius"
          [class.is-dimmed]="hovered() !== null && hovered() !== $index"
          [style.stroke]="arc.color"
          (pointerenter)="hovered.set($index)"
          (pointerleave)="hovered.set(null)"
          [attr.stroke-dasharray]="arc.length + ' ' + circumference"
          [attr.stroke-dashoffset]="-arc.start"
        />
      }
    </svg>
    <p class="center">
      @if (active(); as segment) {
        <span class="center__value is-segment">{{ segment.display ?? segment.value }}</span>
        <span class="center__label">{{ segment.label }}</span>
      } @else {
        <span class="center__value">{{ value() }}</span>
        <span class="center__label">{{ label() }}</span>
      }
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

    .arc {
      pointer-events: visibleStroke;
      cursor: default;
      transition:
        opacity var(--duration-fast) var(--ease-standard),
        stroke-width var(--duration-fast) var(--ease-standard);

      &:hover {
        stroke-width: 18;
      }

      &.is-dimmed {
        opacity: 0.35;
      }
    }

    .center {
      position: absolute;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .center__value {
      @include mx.type(2xl, bold);
      color: var(--color-text);

      &.is-segment {
        @include mx.type(base, bold);
      }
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

  /** Index of the segment under the pointer. */
  protected readonly hovered = signal<number | null>(null);
  protected readonly active = computed(() => {
    const index = this.hovered();
    return index === null ? null : this.segments()[index];
  });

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
