import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tone } from '../../utils/tone';

/**
 * Round initial avatar tinted by a tone (Stitch student lists). Decorative: put the name next
 * to it in text. Size in px through `size` (32, 40, 64…).
 *   <app-avatar name="Omar Hassan" tone="primary" [size]="40" />
 */
@Component({
  selector: 'app-avatar',
  template: '{{ initial() }}',
  styles: `
    :host {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: var(--avatar-size);
      height: var(--avatar-size);
      border-radius: 50%;
      background: var(--tone-soft);
      font-size: calc(var(--avatar-size) * 0.4);
      line-height: 1;
      font-weight: var(--weight-bold);
      color: var(--tone-text);
      user-select: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class]': "'tone-' + tone()",
    '[style.--avatar-size.px]': 'size()',
  },
})
export class Avatar {
  readonly name = input.required<string>();
  readonly tone = input<Tone>('primary');
  readonly size = input(40);

  protected readonly initial = computed(() => this.name().trim().charAt(0).toUpperCase());
}
