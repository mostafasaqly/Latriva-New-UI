import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { FlashcardsService } from '@core/data/flashcards.service';
import { Button } from '@shared/components/button/button';
import { FocusTopbar } from '@shared/components/focus-topbar/focus-topbar';
import { Icon } from '@shared/components/icon/icon';
import { injectPlural } from '@shared/utils/plural';
import { CelebrationStar } from './celebration-star';
import { ReviewAmbient } from './review-ambient';
import { StreakPill } from './streak-pill';

/** Summary after a Daily Review run (Stitch: "Daily Review · Session complete"). Full screen. */
@Component({
  selector: 'app-student-review-complete',
  imports: [
    RouterLink,
    TranslocoDirective,
    Button,
    CelebrationStar,
    FocusTopbar,
    Icon,
    ReviewAmbient,
    StreakPill,
  ],
  providers: [provideTranslocoScope('student')],
  templateUrl: './review-complete.html',
  styleUrl: './review-complete.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewComplete {
  private readonly router = inject(Router);
  protected readonly cards = inject(FlashcardsService);
  protected readonly plural = injectPlural();
  protected readonly home = ROLE_HOME.student;
  protected readonly reviewLink = `${ROLE_HOME.student}/daily-review`;

  /** The finished run, or null when there is none to sum up. */
  protected readonly session = computed(() => {
    const session = this.cards.session();
    return session?.finishedAt ? session : null;
  });

  protected readonly total = computed(() => this.session()?.cards.length ?? 0);
  protected readonly mastery = computed(() =>
    this.total() ? Math.round((this.cards.knew() / this.total()) * 100) : 0,
  );

  /** The last seven days, ticked for each day of the streak. */
  protected readonly week = computed(() => {
    const active = Math.min(7, this.cards.streak());
    return Array.from({ length: 7 }, (_, i) => i >= 7 - active);
  });
  protected readonly activeDays = computed(() => this.week().filter(Boolean).length);

  protected reviewForgotten(): void {
    this.cards.start(this.cards.forgottenCards());
    void this.router.navigateByUrl(this.reviewLink);
  }

  protected exit(): void {
    void this.router.navigateByUrl(this.home);
  }
}
