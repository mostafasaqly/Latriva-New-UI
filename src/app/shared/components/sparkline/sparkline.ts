import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { smoothPath } from '../../utils/smooth-path';

const W = 60;
const H = 20;

/** Tiny decorative trend line (Stitch KPI cards). Time runs with the reading direction. */
@Component({
  selector: 'app-sparkline',
  template: `
    <svg class="flip-rtl" [attr.viewBox]="'0 0 ' + width + ' ' + height" aria-hidden="true">
      <path [attr.d]="path()" />
    </svg>
  `,
  styles: `
    :host {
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
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sparkline {
  readonly values = input.required<readonly number[]>();

  protected readonly width = W;
  protected readonly height = H;

  protected readonly path = computed(() => {
    const values = this.values();
    const min = Math.min(...values);
    const range = Math.max(...values) - min || 1;
    const step = W / Math.max(1, values.length - 1);
    return smoothPath(values.map((v, i) => [i * step, H - 2 - ((v - min) / range) * (H - 4)]));
  });
}
