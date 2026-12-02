import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { RouterLink } from '@angular/router';
import { Button } from '@shared/components/button/button';
import { HeroMockup } from '../hero-mockup/hero-mockup';
import { HERO_AUDIENCES } from '../../landing.data';

@Component({
  selector: 'app-landing-hero',
  imports: [TranslocoDirective, RouterLink, Button, HeroMockup],
  templateUrl: './landing-hero.html',
  styleUrl: './landing-hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingHero {
  protected readonly audiences = HERO_AUDIENCES;
}
