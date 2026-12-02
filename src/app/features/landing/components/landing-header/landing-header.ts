import { ChangeDetectionStrategy, Component, effect, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { RouterLink } from '@angular/router';
import { BrandLogo } from '@shared/components/brand-logo/brand-logo';
import { Button } from '@shared/components/button/button';
import { LanguageSwitch } from '@shared/components/language-switch/language-switch';
import { injectIsDown } from '@shared/utils/media-query';
import { NAV_LINKS } from '../../landing.data';

@Component({
  selector: 'app-landing-header',
  imports: [TranslocoDirective, RouterLink, BrandLogo, Button, LanguageSwitch],
  templateUrl: './landing-header.html',
  styleUrl: './landing-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'closeMenu()' },
})
export class LandingHeader {
  protected readonly links = NAV_LINKS;
  protected readonly menuOpen = signal(false);

  /** The burger menu only exists below the `md` breakpoint. */
  private readonly isCompact = injectIsDown('md');

  constructor() {
    effect(() => {
      if (!this.isCompact()) this.menuOpen.set(false);
    });
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
