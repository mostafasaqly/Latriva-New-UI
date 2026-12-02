import { ChangeDetectionStrategy, Component } from '@angular/core';
import { provideTranslocoScope } from '@jsverse/transloco';
import { LandingAudience } from './components/landing-audience/landing-audience';
import { LandingCta } from './components/landing-cta/landing-cta';
import { LandingFeatures } from './components/landing-features/landing-features';
import { LandingFooter } from './components/landing-footer/landing-footer';
import { LandingHeader } from './components/landing-header/landing-header';
import { LandingHero } from './components/landing-hero/landing-hero';
import { LandingHowItWorks } from './components/landing-how-it-works/landing-how-it-works';
import { LandingPricing } from './components/landing-pricing/landing-pricing';

@Component({
  selector: 'app-landing',
  imports: [
    LandingHeader,
    LandingHero,
    LandingFeatures,
    LandingAudience,
    LandingHowItWorks,
    LandingPricing,
    LandingCta,
    LandingFooter,
  ],
  // Texts in public/i18n/landing/<lang>.json, fetched only when this page opens.
  providers: [provideTranslocoScope('landing')],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Landing {}
