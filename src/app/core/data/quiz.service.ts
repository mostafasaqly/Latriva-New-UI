import { computed, Injectable, signal } from '@angular/core';
import { LIBRARY_MOCK, QUIZ_DRAFT_MOCK } from './mock/library.mock';
import { Difficulty, LibraryBook, QuizDraft } from './quiz.models';

/** Quiz size rules (Free plan). */
export const QUIZ_LIMITS = {
  min: 5,
  perChapter: 5,
  planCap: 20,
  minutesPerQuestion: 1.2,
} as const;

/**
 * The student's library and the quiz being set up. Lives at the root so the quiz page that
 * follows the wizard can read the same draft. TEMPORARY: mock data until the API exists.
 */
@Injectable({ providedIn: 'root' })
export class QuizService {
  private readonly _draft = signal<QuizDraft>(QUIZ_DRAFT_MOCK);

  readonly library = signal<readonly LibraryBook[]>(LIBRARY_MOCK).asReadonly();
  readonly draft = this._draft.asReadonly();

  /** Selected books, in library order. */
  readonly books = computed(() => {
    const ids = new Set(this._draft().bookIds);
    return this.library().filter((book) => ids.has(book.id));
  });

  /** Selected chapters, in library order. */
  readonly chapters = computed(() => {
    const ids = new Set(this._draft().chapterIds);
    return this.books().flatMap((book) => book.chapters.filter((ch) => ids.has(ch.id)));
  });

  /** Most questions the chosen chapters allow, within the plan cap. */
  readonly maxQuestions = computed(() =>
    Math.max(
      QUIZ_LIMITS.min,
      Math.min(this.chapters().length * QUIZ_LIMITS.perChapter, QUIZ_LIMITS.planCap),
    ),
  );

  /** Question count that will be used (the request clamped to the allowed range). */
  readonly questions = computed(() =>
    Math.min(Math.max(this._draft().questions, QUIZ_LIMITS.min), this.maxQuestions()),
  );

  readonly minutes = computed(() => Math.round(this.questions() * QUIZ_LIMITS.minutesPerQuestion));

  readonly ready = computed(() => this.books().length > 0 && this.chapters().length > 0);

  toggleBook(id: string): void {
    this._draft.update((draft) => {
      if (!draft.bookIds.includes(id)) return { ...draft, bookIds: [...draft.bookIds, id] };
      // Dropping a book also drops its chapters.
      const chapterIds = new Set(
        this.library()
          .find((b) => b.id === id)
          ?.chapters.map((c) => c.id),
      );
      return {
        ...draft,
        bookIds: draft.bookIds.filter((b) => b !== id),
        chapterIds: draft.chapterIds.filter((c) => !chapterIds.has(c)),
      };
    });
  }

  toggleChapter(id: string): void {
    this._draft.update((draft) => ({
      ...draft,
      chapterIds: draft.chapterIds.includes(id)
        ? draft.chapterIds.filter((c) => c !== id)
        : [...draft.chapterIds, id],
    }));
  }

  setChapters(ids: readonly string[]): void {
    this._draft.update((draft) => ({ ...draft, chapterIds: [...ids] }));
  }

  setDifficulty(difficulty: Difficulty): void {
    this._draft.update((draft) => ({ ...draft, difficulty }));
  }

  setQuestions(count: number): void {
    const questions = Math.min(Math.max(Math.round(count), QUIZ_LIMITS.min), this.maxQuestions());
    this._draft.update((draft) => ({ ...draft, questions }));
  }
}
