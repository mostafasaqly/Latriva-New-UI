import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';
import { LanguageSwitch } from '../language-switch/language-switch';

/**
 * Top bar of the full-screen "focus" pages (taking a quiz, flashcards): logo tile + projected
 * title on the start side; projected extras (`[topbarExtra]`), language and Exit on the end side.
 * Below 520px the Exit label is kept only for screen readers.
 */
@Component({
  selector: 'header[appFocusTopbar]',
  imports: [Button, Icon, LanguageSwitch],
  template: `
    <div class="title">
      <span class="icon-tile icon-tile--solid logo" aria-hidden="true">
        <app-icon name="graduation" [size]="20" />
      </span>
      <ng-content />
    </div>
    <div class="actions">
      <ng-content select="[topbarExtra]" />
      <app-language-switch />
      <button appButton variant="outline" type="button" class="exit" (click)="exit.emit()">
        <app-icon name="close" [size]="14" [strokeWidth]="2.2" />
        <span class="exit__label">{{ exitLabel() }}</span>
      </button>
    </div>
  `,
  styles: `
    @use 'breakpoints' as bp;
    @use 'mixins' as mx;

    :host {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 20px 48px;

      @include bp.down(md) {
        padding: 16px 24px;
      }

      @include bp.down(xs) {
        gap: 8px;
        padding: 12px 16px;
      }
    }

    .title {
      display: flex;
      align-items: center;
      gap: 14px;
      min-width: 0;

      @include bp.down(xs) {
        gap: 10px;
      }
    }

    .logo {
      width: 40px;
      height: 40px;

      @include bp.down(xs) {
        width: 36px;
        height: 36px;
      }
    }

    .actions {
      display: flex;
      flex: none;
      align-items: center;
      gap: 12px;

      @include bp.down(xs) {
        gap: 8px;
      }
    }

    .exit.exit {
      @include mx.type(sm, medium);
      padding: 9px 16px;

      @include bp.down(xs) {
        padding: 9px 11px;
      }
    }

    :host(.is-round) .exit.exit {
      border-radius: var(--radius-pill);
    }

    .exit__label {
      @include bp.down(xs) {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-round]': 'round()' },
})
export class FocusTopbar {
  readonly exitLabel = input.required<string>();
  /** Pill-shaped Exit button (Daily Review screens). */
  readonly round = input(false);
  readonly exit = output();
}
