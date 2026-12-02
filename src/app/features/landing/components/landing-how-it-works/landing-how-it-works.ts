import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { SectionHeading } from '@shared/components/section-heading/section-heading';
import { STEPS } from '../../landing.data';

@Component({
  selector: 'app-landing-how-it-works',
  imports: [TranslocoDirective, SectionHeading],
  templateUrl: './landing-how-it-works.html',
  styleUrl: './landing-how-it-works.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingHowItWorks {
  protected readonly steps = STEPS;
}
