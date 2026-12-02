import { computed, Injectable, signal } from '@angular/core';
import { LIBRARY_MOCK, QUIZ_DRAFT_MOCK } from './mock/library.mock';
import { chapterQuestions } from './mock/questions.mock';
import { Difficulty, LibraryBook, QuizDraft, QuizQuestion, QuizSession } from './quiz.models';

/** The quiz in progress survives a page reload (same tab only). */
const SESSION_KEY = 'latriva.quiz';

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
  private readonly _session = signal<QuizSession | null>(readSession());

  readonly library = signal<readonly LibraryBook[]>(LIBRARY_MOCK).asReadonly();
  readonly draft = this._draft.asReadonly();
  /** The quiz being taken, or the last finished one (for its results). */
  readonly session = this._session.asReadonly();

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

  /** Sets up a quiz on one chapter only (e.g. "Practice this chapter"), keeping the level. */
  focusChapter(bookId: string, chapterId: string): void {
    this._draft.update((draft) => ({
      ...draft,
      bookIds: [bookId],
      chapterIds: [chapterId],
      questions: QUIZ_LIMITS.perChapter,
    }));
  }

  /** Starts a quiz setup on one book, with its chapters still to pick (e.g. from search). */
  focusBook(bookId: string): void {
    this._draft.update((draft) => ({ ...draft, bookIds: [bookId], chapterIds: [] }));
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

  /* ---------- taking the quiz ---------- */

  /** Builds a quiz from the current choices: questions spread evenly over the chapters. */
  start(): void {
    const chapters = this.chapters();
    if (!chapters.length) return;
    const total = this.questions();
    const perChapter = Math.ceil(total / chapters.length);
    const pools = chapters.map((chapter) => {
      const book = this.books().find((b) => chapter.id.startsWith(b.id + '-'))!;
      return chapterQuestions(book, chapter, perChapter).map(
        ([text, options, correctIndex, explanation], i): QuizQuestion => ({
          id: `${chapter.id}-q${i + 1}`,
          text,
          options,
          correctIndex,
          explanation,
          bookId: book.id,
          chapterId: chapter.id,
        }),
      );
    });
    // Round robin: one question from each chapter in turn.
    const questions = Array.from({ length: perChapter }, (_, i) => pools.map((pool) => pool[i]))
      .flat()
      .slice(0, total);

    this.saveSession({
      id: crypto.randomUUID(),
      bookIds: this._draft().bookIds,
      difficulty: this._draft().difficulty,
      questions,
      answers: questions.map(() => null),
      current: 0,
      startedAt: new Date().toISOString(),
    });
  }

  /** Makes sure a quiz is running (e.g. the quiz page was opened directly). */
  ensureSession(): void {
    const session = this._session();
    if (!session || session.finishedAt) this.start();
  }

  answer(option: number): void {
    this.updateSession((s) => ({
      ...s,
      answers: s.answers.map((a, i) => (i === s.current ? option : a)),
    }));
  }

  goTo(index: number): void {
    this.updateSession((s) => ({
      ...s,
      current: Math.min(Math.max(index, 0), s.questions.length - 1),
    }));
  }

  finish(): void {
    this.updateSession((s) => ({ ...s, finishedAt: new Date().toISOString() }));
  }

  /** Takes the same questions again, from the start. */
  retry(): void {
    const session = this._session();
    if (!session) return;
    this.saveSession({
      id: crypto.randomUUID(),
      bookIds: session.bookIds,
      difficulty: session.difficulty,
      questions: session.questions,
      answers: session.questions.map(() => null),
      current: 0,
      startedAt: new Date().toISOString(),
    });
  }

  /** Leaves the quiz without results. */
  discard(): void {
    this.saveSession(null);
  }

  /** Library entry of a book or chapter id. */
  bookOf(id: string): LibraryBook | undefined {
    return this.library().find((b) => id === b.id || id.startsWith(b.id + '-'));
  }

  private updateSession(change: (session: QuizSession) => QuizSession): void {
    const session = this._session();
    if (session && !session.finishedAt) this.saveSession(change(session));
  }

  private saveSession(session: QuizSession | null): void {
    this._session.set(session);
    try {
      if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Storage full or blocked: the quiz still works, it just won't survive a reload.
    }
  }
}

function readSession(): QuizSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as QuizSession) : null;
  } catch {
    return null;
  }
}
