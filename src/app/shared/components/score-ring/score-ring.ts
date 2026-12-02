import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tone } from '../../utils/tone';

const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * Donut gauge for a score (0–100), starting at 12 o'clock and running clockwise (mirrored in
 * RTL). Put the figure inside as content: `<app-score-ring [value]="60">3/5</app-score-ring>`.
 */
@Component({
  selector: 'app-score-ring',
  template: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="track" cx="50" cy="50" [attr.r]="radius" />
      <circle
        class="fill"
        cx="50"
        cy="50"
        [attr.r]="radius"
        [attr.stroke-dasharray]="circumference"
        [attr.stroke-dashoffset]="offset()"
      />
    </svg>
    <div class="content"><ng-content /></div>
  `,
  styles: `
    :host {
      position: relative;
      display: grid;
      flex: none;
      place-items: center;
      width: var(--ring-size, 176px);
      aspect-ratio: 1;
    }

    svg {
      position: absolute;
      inset: 0;
      transform: rotate(-90deg);
    }

    :host-context([dir='rtl']) svg {
      transform: rotate(-90deg) scaleY(-1);
    }

    circle {
      fill: none;
      stroke-width: var(--ring-stroke, 8);
    }

    .track {
      stroke: var(--color-border);
    }

    .fill {
      stroke: var(--tone, var(--color-primary));
      transition: stroke-dashoffset var(--duration-base) var(--ease-standard);
    }

    .content {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'img',
    '[attr.aria-label]': 'label() || null',
    '[class]': "'tone-' + tone()",
  },
})
export class ScoreRing {
  /** Filled share, 0–100. */
  readonly value = input.required<number>();
  readonly tone = input<Tone>('primary');
  /** Accessible description ("3 of 5 correct"). */
  readonly label = input<string>();

  protected readonly radius = RADIUS;
  protected readonly circumference = CIRCUMFERENCE;
  protected readonly offset = computed(
    () => CIRCUMFERENCE * (1 - Math.max(0, Math.min(100, this.value())) / 100),
  );
}
