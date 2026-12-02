import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { SectionHeading } from '@shared/components/section-heading/section-heading';
import { FEATURES } from '../../landing.data';

@Component({
  selector: 'app-landing-features',
  imports: [TranslocoDirective, SectionHeading],
  templateUrl: './landing-features.html',
  styleUrl: './landing-features.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingFeatures {
  protected readonly features = FEATURES;
}
