import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type ButtonVariant =
  | 'primary'
  | 'outline'
  | 'soft'
  | 'warning'
  | 'ghost'
  | 'danger'
  | 'outline-danger'
  | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

/**
 * Styled button / link. Apply as an attribute: `<a appButton variant="primary">…</a>`.
 * Always set `type` on a `<button>` (`type="button"` unless it submits a form).
 */
@Component({
  selector: 'a[appButton], button[appButton]',
  template: '<ng-content />',
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'btn',
    '[class]': '"btn--" + variant() + " btn--" + size()',
    '[class.btn--block]': 'block()',
  },
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly block = input(false);
}
