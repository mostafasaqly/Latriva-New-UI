import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { RouterLink } from '@angular/router';
import { BrandLogo } from '@shared/components/brand-logo/brand-logo';
import { FOOTER_COMPANY_LINKS, NAV_LINKS } from '../../landing.data';

@Component({
  selector: 'app-landing-footer',
  imports: [TranslocoDirective, RouterLink, BrandLogo],
  templateUrl: './landing-footer.html',
  styleUrl: './landing-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingFooter {
  protected readonly productLinks = NAV_LINKS;
  protected readonly companyLinks = FOOTER_COMPANY_LINKS;
  protected readonly year = new Date().getFullYear();
}
