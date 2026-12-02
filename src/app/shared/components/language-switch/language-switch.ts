import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { LanguageService } from '@core/i18n/language.service';
import { Icon } from '../icon/icon';

/**
 * Pill button that switches between English and Arabic. It shows the language you switch TO,
 * written in that language (so its texts come from the current language's file).
 */
@Component({
  selector: 'app-language-switch',
  imports: [TranslocoDirective, Icon],
  template: `
    <button
      *transloco="let t; prefix: 'language'"
      type="button"
      class="lang"
      [attr.lang]="targetLang()"
      [attr.aria-label]="t('switchAria')"
      (click)="language.toggle()"
    >
      <app-icon name="globe" [size]="14" [strokeWidth]="1.8" />
      <span>{{ t('switchLabel') }}</span>
    </button>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: inline-flex;
    }

    .lang {
      @include mx.type(xs, medium);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--color-text-body);
      transition: background-color var(--duration-fast) var(--ease-standard);

      &:hover {
        background: var(--color-surface-muted);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitch {
  protected readonly language = inject(LanguageService);
  protected readonly targetLang = computed(() => (this.language.language() === 'ar' ? 'en' : 'ar'));
}
