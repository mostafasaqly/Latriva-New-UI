import { computed, inject, Injectable, signal } from '@angular/core';
import { CardRating, Flashcard, FlashcardSession } from './flashcards.models';
import { DUE_CARDS_MOCK } from './mock/flashcards.mock';
import { LIBRARY_MOCK } from './mock/library.mock';
import { LibraryBook } from './quiz.models';
import { StudentService } from './student.service';

/** The session in progress survives a reload (same tab only). */
const SESSION_KEY = 'latriva.flashcards';
/** Set once a session is finished today (counts towards the streak). */
const DONE_KEY = 'latriva.flashcards.done';

/**
 * Daily Review: today's due cards and the run through them. TEMPORARY: mock cards until the
 * API exists; ratings would feed the spaced-repetition schedule there.
 */
@Injectable({ providedIn: 'root' })
export class FlashcardsService {
  private readonly student = inject(StudentService);
  private readonly library: readonly LibraryBook[] = LIBRARY_MOCK;

  private readonly _session = signal<FlashcardSession | null>(readSession());
  private readonly _doneToday = signal(readDone());

  readonly dueCards = signal<readonly Flashcard[]>(DUE_CARDS_MOCK).asReadonly();
  /** The run in progress, or the last finished one (for its summary). */
  readonly session = this._session.asReadonly();

  /** Streak in days; today counts once a session is finished. */
  readonly streak = computed(
    () => this.student.dashboard().streakDays + (this._doneToday() ? 1 : 0),
  );

  readonly knew = computed(() => this.count('knew'));
  readonly forgot = computed(() => this.count('forgot'));

  /** Starts a run through `cards` (default: today's due cards). */
  start(cards: readonly Flashcard[] = this.dueCards()): void {
    if (!cards.length) return;
    this.save({
      id: `review-${Date.now()}`,
      cards: [...cards],
      ratings: cards.map(() => null),
      current: 0,
      flipped: false,
      startedAt: new Date().toISOString(),
    });
  }

  /** Makes sure there is a run to show: keeps an unfinished one, else starts a new one. */
  ensureSession(): void {
    const session = this._session();
    if (!session || session.finishedAt) this.start();
  }

  flip(): void {
    this.update((s) => ({ ...s, flipped: !s.flipped }));
  }

  /** Rates the current card (once its answer is shown) and moves on; the last one finishes. */
  rate(rating: CardRating): void {
    this.update((s) => {
      if (!s.flipped) return s;
      const ratings = s.ratings.map((r, i) => (i === s.current ? rating : r));
      const last = s.current >= s.cards.length - 1;
      return last
        ? { ...s, ratings, finishedAt: new Date().toISOString() }
        : { ...s, ratings, current: s.current + 1, flipped: false };
    });
    if (this._session()?.finishedAt) this.markDone();
  }

  /** Cards rated "forgot" in the current / last run. */
  forgottenCards(): Flashcard[] {
    const session = this._session();
    return session ? session.cards.filter((_, i) => session.ratings[i] === 'forgot') : [];
  }

  bookOf(id: string): LibraryBook | undefined {
    return this.library.find((book) => book.id === id);
  }

  private count(rating: CardRating): number {
    return this._session()?.ratings.filter((r) => r === rating).length ?? 0;
  }

  /** Changes the run in progress (a finished run is read-only). */
  private update(change: (session: FlashcardSession) => FlashcardSession): void {
    const session = this._session();
    if (session && !session.finishedAt) this.save(change(session));
  }

  private save(session: FlashcardSession): void {
    this._session.set(session);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  private markDone(): void {
    this._doneToday.set(true);
    sessionStorage.setItem(DONE_KEY, today());
  }
}

function today(): string {
  return new Date().toDateString();
}

function readDone(): boolean {
  return sessionStorage.getItem(DONE_KEY) === today();
}

function readSession(): FlashcardSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as FlashcardSession) : null;
  } catch {
    return null;
  }
}
