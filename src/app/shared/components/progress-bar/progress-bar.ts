import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tone } from '../../utils/tone';

/** Thin rounded progress track. `value` is 0–100. Give it a `label` for screen readers. */
@Component({
  selector: 'app-progress-bar',
  template: `<span class="fill" [style.inline-size.%]="clamped()"></span>`,
  styles: `
    :host {
      display: block;
      height: var(--progress-height, 8px);
      overflow: hidden;
      border-radius: var(--radius-pill);
      background: var(--color-surface-sunken);
    }

    .fill {
      display: block;
      height: 100%;
      border-radius: inherit;
      background: var(--tone, var(--color-primary));
      transition: inline-size var(--duration-base) var(--ease-standard);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    '[attr.aria-valuenow]': 'clamped()',
    '[attr.aria-label]': 'label() || null',
    '[class]': "'tone-' + tone()",
  },
})
export class ProgressBar {
  readonly value = input.required<number>();
  readonly tone = input<Tone>('primary');
  readonly label = input<string>();

  protected readonly clamped = computed(() => Math.max(0, Math.min(100, Math.round(this.value()))));
}
