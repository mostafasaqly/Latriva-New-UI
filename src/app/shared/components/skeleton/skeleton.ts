import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Grey placeholder while content loads. Decorative (hidden from screen readers). */
@Component({
  selector: 'app-skeleton',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class.is-circle]': "shape() === 'circle'",
    '[style.width]': 'width()',
    '[style.height]': 'height()',
  },
  styles: `
    :host {
      display: block;
      max-width: 100%;
      border-radius: var(--radius-md);
      background: linear-gradient(90deg, var(--color-surface-sunken) 25%, var(--color-surface-muted) 50%, var(--color-surface-sunken) 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s linear infinite;
    }
    :host(.is-circle) { border-radius: 50%; }
    @keyframes shimmer { to { background-position: -200% 0; } }
    @media (prefers-reduced-motion: reduce) { :host { animation: none; } }
  `,
})
export class Skeleton {
  readonly width = input('100%');
  readonly height = input('16px');
  readonly shape = input<'block' | 'circle'>('block');
}
