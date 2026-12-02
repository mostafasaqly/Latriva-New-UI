import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { AUDIENCES } from '../../landing.data';

@Component({
  selector: 'app-landing-audience',
  imports: [TranslocoDirective],
  templateUrl: './landing-audience.html',
  styleUrl: './landing-audience.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingAudience {
  protected readonly audiences = AUDIENCES;
}
