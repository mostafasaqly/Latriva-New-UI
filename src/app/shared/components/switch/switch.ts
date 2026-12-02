import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

/**
 * On/off switch (Stitch settings toggles). A `<button role="switch">`, so Space/Enter toggle it.
 * Two-way bind `[(checked)]`; give it a `label` (usually the row title) for screen readers.
 */
@Component({
  selector: 'app-switch',
  template: `
    <button
      type="button"
      role="switch"
      class="switch"
      [attr.aria-checked]="checked()"
      [attr.aria-label]="label()"
      [attr.aria-describedby]="describedBy() || null"
      (click)="checked.set(!checked())"
    >
      <span class="thumb"></span>
    </button>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
    }

    .switch {
      position: relative;
      width: 44px;
      height: 24px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-pill);
      background: var(--color-border);
      cursor: pointer;
      transition: background-color var(--duration-fast) var(--ease-standard);

      &[aria-checked='true'] {
        background: var(--color-primary);
      }
    }

    .thumb {
      position: absolute;
      top: 2px;
      inset-inline-start: 2px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--color-surface);
      box-shadow: var(--shadow-sm);
      transition: inset-inline-start var(--duration-fast) var(--ease-standard);

      [aria-checked='true'] & {
        inset-inline-start: 22px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Switch {
  readonly checked = model(false);
  readonly label = input.required<string>();
  readonly describedBy = input<string>();
}
