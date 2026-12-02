import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

/**
 * Latriva logo (mark + name), linking home.
 * - size: sm 32px mark (footer, auth form), md 36px (headers), lg 44px (auth brand panel)
 * - tone: `inverse` for purple backgrounds (glass mark, white name)
 */
@Component({
  selector: 'app-brand-logo',
  imports: [TranslocoDirective, RouterLink],
  templateUrl: './brand-logo.html',
  styleUrl: './brand-logo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"brand--" + size() + " brand--" + tone()',
  },
})
export class BrandLogo {
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly tone = input<'default' | 'inverse'>('default');

  protected readonly icon = computed(() =>
    this.size() === 'sm'
      ? { src: 'images/landing/footer-logo-cap.svg', px: 16 }
      : { src: 'images/landing/header-logo-cap.svg', px: this.size() === 'lg' ? 24 : 20 },
  );
}
