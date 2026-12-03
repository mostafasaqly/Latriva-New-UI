import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { smoothPath } from '../../utils/smooth-path';

const W = 60;
const H = 20;

/**
 * Tiny trend line (Stitch KPI cards). Time runs with the reading direction. Moving the pointer
 * over it marks the nearest point and shows its value (`labels`, when given, as formatted text).
 * Decorative for screen readers: the card states the figure.
 */
@Component({
  selector: 'app-sparkline',
  template: `
    <svg class="flip-rtl" [attr.viewBox]="'0 0 ' + width + ' ' + height" aria-hidden="true">
      <path [attr.d]="path()" />
    </svg>
    @if (active(); as point) {
      <span class="marker" aria-hidden="true" [style.left.%]="point.left" [style.top.%]="point.top">
        <span class="tip">{{ point.text }}</span>
      </span>
    }
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      position: relative;
      display: block;
      flex: 0 1 auto;
      min-width: 40px;
      width: 80px;
      height: 32px;
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    path {
      fill: none;
      stroke: var(--tone, var(--color-primary));
      stroke-width: 2;
      stroke-linecap: round;
    }

    .marker {
      position: absolute;
      width: 8px;
      height: 8px;
      border: 2px solid var(--color-surface);
      border-radius: 50%;
      background: var(--tone, var(--color-primary));
      box-shadow: 0 0 0 1px var(--tone, var(--color-primary));
      transform: translate(-50%, -50%);
      pointer-events: none;
    }

    .tip {
      @include mx.chart-tip;
      @include mx.chart-tip-visible;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(pointermove)': 'track($event)',
    '(pointerleave)': 'index.set(null)',
  },
})
export class Sparkline {
  readonly values = input.required<readonly number[]>();
  /** Text for each value in the tooltip (e.g. "82%", "1h 20m"); the raw number otherwise. */
  readonly labels = input<readonly string[]>();

  protected readonly width = W;
  protected readonly height = H;
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  protected readonly index = signal<number | null>(null);

  private readonly points = computed(() => {
    const values = this.values();
    const min = Math.min(...values);
    const range = Math.max(...values) - min || 1;
    const step = W / Math.max(1, values.length - 1);
    return values.map((v, i): [number, number] => [
      i * step,
      H - 2 - ((v - min) / range) * (H - 4),
    ]);
  });

  protected readonly path = computed(() => smoothPath(this.points()));

  /** Hovered point, in % of the box (physical left, so RTL uses the mirrored x). */
  protected readonly active = computed(() => {
    const i = this.index();
    const point = i === null ? undefined : this.points()[i];
    if (i === null || !point) return null;
    const x = (point[0] / W) * 100;
    return {
      left: this.rtl() ? 100 - x : x,
      top: (point[1] / H) * 100,
      text: this.labels()?.[i] ?? String(this.values()[i]),
    };
  });

  private rtl(): boolean {
    return getComputedStyle(this.host.nativeElement).direction === 'rtl';
  }

  protected track(event: PointerEvent): void {
    const count = this.values().length;
    if (count < 2) return;
    const box = this.host.nativeElement.getBoundingClientRect();
    let share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    if (this.rtl()) share = 1 - share;
    this.index.set(Math.round(share * (count - 1)));
  }
}
