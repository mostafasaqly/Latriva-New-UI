import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injector,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { CardRating } from '@core/data/flashcards.models';
import { FlashcardsService } from '@core/data/flashcards.service';
import { FocusTopbar } from '@shared/components/focus-topbar/focus-topbar';
import { Icon } from '@shared/components/icon/icon';
import { injectPlural } from '@shared/utils/plural';
import { FlashcardCard } from './flashcard-card';
import { ReviewAmbient } from './review-ambient';
import { StreakPill } from './streak-pill';

/**
 * Daily Review flashcards (Stitch: "Daily Review · Flashcards"). Full screen: flip a card, then
 * say whether you knew it. The run survives a reload; finishing opens the session summary.
 */
@Component({
  selector: 'app-student-daily-review',
  imports: [TranslocoDirective, FlashcardCard, FocusTopbar, Icon, ReviewAmbient, StreakPill],
  providers: [provideTranslocoScope('student')],
  templateUrl: './daily-review.html',
  styleUrl: './daily-review.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKey($event)' },
})
export class DailyReview {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly cardRef = viewChild(FlashcardCard);
  protected readonly cards = inject(FlashcardsService);
  protected readonly plural = injectPlural();

  protected readonly session = this.cards.session;
  protected readonly card = computed(() => {
    const session = this.session();
    return session ? session.cards[session.current] : undefined;
  });
  protected readonly total = computed(() => this.session()?.cards.length ?? 0);
  protected readonly left = computed(() => this.total() - this.cards.knew() - this.cards.forgot());

  /** "Biology" + chapter number of the current card. */
  protected readonly source = computed(() => {
    const card = this.card();
    const book = card && this.cards.bookOf(card.bookId);
    const chapter = book?.chapters.find((c) => c.id === card?.chapterId);
    return book && chapter ? { subject: book.subject, n: chapter.number } : null;
  });

  constructor() {
    this.cards.ensureSession();
  }

  protected flip(): void {
    this.cards.flip();
  }

  protected rate(rating: CardRating): void {
    if (!this.session()?.flipped) return;
    this.cards.rate(rating);
    if (this.session()?.finishedAt) {
      void this.router.navigateByUrl(`${ROLE_HOME.student}/daily-review/complete`);
      return;
    }
    // Keep keyboard users on the card for the next one.
    afterNextRender(() => this.cardRef()?.focus(), { injector: this.injector });
  }

  /** Progress is kept: Exit just leaves (the run resumes next time). */
  protected exit(): void {
    void this.router.navigateByUrl(ROLE_HOME.student);
  }

  /** 1 = forgot it, 2 = knew it (once the answer shows). Space/Enter flip via the card button. */
  protected onKey(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable="true"], dialog')) return;
    if (event.key === '1') this.rate('forgot');
    else if (event.key === '2') this.rate('knew');
  }
}
