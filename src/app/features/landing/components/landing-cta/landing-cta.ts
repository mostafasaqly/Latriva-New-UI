import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { RouterLink } from '@angular/router';
import { Button } from '@shared/components/button/button';

@Component({
  selector: 'app-landing-cta',
  imports: [TranslocoDirective, RouterLink, Button],
  templateUrl: './landing-cta.html',
  styleUrl: './landing-cta.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingCta {}
