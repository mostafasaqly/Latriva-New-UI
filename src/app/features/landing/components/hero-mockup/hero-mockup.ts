import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

/** Decorative product preview (quiz, chat, flashcard) shown in the landing hero. */
@Component({
  selector: 'app-hero-mockup',
  imports: [TranslocoDirective],
  templateUrl: './hero-mockup.html',
  styleUrl: './hero-mockup.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class HeroMockup {}
