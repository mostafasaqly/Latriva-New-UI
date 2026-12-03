import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { AiApi } from '@core/api/ai-api';
import { AiQuiz } from '@core/api/ai-api.models';
import { AiUser } from '@core/api/ai-user';
import { LibraryService } from './library.service';
import { Difficulty, LibraryBook, QuizDraft, QuizQuestion, QuizSession } from './quiz.models';

/** The quiz in progress survives a page reload (same tab only). */
const SESSION_KEY = 'latriva.quiz';

/** Quiz size rules. */
export const QUIZ_LIMITS = {
  min: 5,
  perChapter: 5,
  planCap: 20,
  minutesPerQuestion: 1.2,
} as const;

const LETTERS = 'ABCDEFGH';

export type QuizStatus = 'idle' | 'starting' | 'finishing' | 'error';

/**
 * The quiz being set up and taken. Questions are written by the AI service
 * (`POST /quiz/generate`), answers are marked there on finish (`POST /quiz/evaluate`)
 * and the results read back (`GET /quiz/{id}/results`).
 */
@Injectable({ providedIn: 'root' })
export class QuizService {
  private readonly api = inject(AiApi);
  private readonly aiUser = inject(AiUser);
  private readonly lib = inject(LibraryService);

  private readonly _draft = signal<QuizDraft>({
    bookIds: [],
    chapterIds: [],
    difficulty: 'medium',
    questions: 10,
  });
  private readonly _session = signal<QuizSession | null>(readSession());
  private readonly _status = signal<QuizStatus>('idle');
  /** Text passages the chosen books and chapters have (null while unknown). */
  private readonly _available = signal<number | null>(null);
  /** What the last quiz was made from, so "Start again" asks for the same kind. */
  private mode: 'draft' | 'weak' = 'draft';
  private countRun = 0;
  private countKey = '';
  /** Passages per book and chapter list: they do not change, so each is asked once. */
  private readonly counts = new Map<string, Promise<number>>();

  readonly library = this.lib.books;
  readonly libraryState = this.lib.state;
  readonly draft = this._draft.asReadonly();
  /** The quiz being taken, or the last finished one (for its results). */
  readonly session = this._session.asReadonly();
  /** Waiting for the AI service, or its last call failed. */
  readonly status = this._status.asReadonly();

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

  /** Selected books that have no chapters: the quiz covers the whole book. */
  readonly wholeBooks = computed(() => this.books().filter((book) => !book.chapters.length));

  /** Most questions the choices allow, within the plan cap. */
  readonly maxQuestions = computed(() => {
    const parts = this.chapters().length + this.wholeBooks().length;
    return Math.max(QUIZ_LIMITS.min, Math.min(parts * QUIZ_LIMITS.perChapter, QUIZ_LIMITS.planCap));
  });

  /** Question count that will be used (the request clamped to the allowed range). */
  readonly questions = computed(() =>
    Math.min(Math.max(this._draft().questions, QUIZ_LIMITS.min), this.maxQuestions()),
  );

  readonly minutes = computed(() => Math.round(this.questions() * QUIZ_LIMITS.minutesPerQuestion));

  readonly ready = computed(
    () => this.books().length > 0 && this.chapters().length + this.wholeBooks().length > 0,
  );

  /**
   * Text passages the choices have (`GET /books/{book}/chapters/chunk-count`, summed over the
   * books). The AI writes at most one question per passage, so a smaller number means a
   * shorter quiz than asked. Null while unknown.
   */
  readonly available = this._available.asReadonly();

  /** The quiz will likely be shorter than asked. */
  readonly short = computed(() => {
    const available = this._available();
    return available !== null && available < this.questions();
  });

  constructor() {
    effect(() => {
      const parts = this.books().map((book) => ({
        book: book.id,
        chapters: this.chapters()
          .filter((c) => book.chapters.includes(c))
          .map((c) => c.number),
      }));
      untracked(() => void this.countPassages(parts));
    });
  }

  reloadLibrary(): void {
    void this.lib.reload();
  }

  toggleBook(id: string): void {
    this._draft.update((draft) => {
      if (!draft.bookIds.includes(id)) return { ...draft, bookIds: [...draft.bookIds, id] };
      // Dropping a book also drops its chapters.
      const chapterIds = new Set(this.lib.book(id)?.chapters.map((c) => c.id));
      return {
        ...draft,
        bookIds: draft.bookIds.filter((b) => b !== id),
        chapterIds: draft.chapterIds.filter((c) => !chapterIds.has(c)),
      };
    });
    void this.lib.loadChapters(this._draft().bookIds);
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
      chapterIds: chapterId ? [chapterId] : [],
      questions: QUIZ_LIMITS.perChapter,
    }));
    void this.lib.loadChapters([bookId]);
  }

  /** Starts a quiz setup on one book, with its chapters still to pick (e.g. from search). */
  focusBook(bookId: string): void {
    this._draft.update((draft) => ({ ...draft, bookIds: [bookId], chapterIds: [] }));
    void this.lib.loadChapters([bookId]);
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

  /** Asks the AI service for a quiz on the current choices. */
  start(): Promise<void> {
    if (!this.ready()) return Promise.resolve();
    this.mode = 'draft';
    const draft = this._draft();
    const chapters = this.chapters();
    return this.generate(
      draft.bookIds,
      chapters.map((c) => c.id),
      draft.difficulty,
      this.questions(),
    );
  }

  /** Makes sure a quiz is running (e.g. the quiz page was opened directly). */
  ensureSession(): void {
    const session = this._session();
    if ((!session || session.finishedAt) && this._status() !== 'starting') {
      void this.restart().catch(() => undefined); // the page shows the error state
    }
  }

  /** Asks again for the last kind of quiz (after a failure, or with no quiz running). */
  restart(): Promise<void> {
    return this.mode === 'weak' ? this.startWeakPoints() : this.start();
  }

  answer(option: number): void {
    const session = this._session();
    // Already marked by the AI service (a finish that half failed): the answer is final.
    if (session?.questions[session.current]?.marked) return;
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

  /**
   * Sends the answers to be marked, then reads the results. Resolves once they are shown.
   * Answers that could not be marked make it reject; the ones that were are kept, so calling
   * it again sends only the rest (none is marked twice).
   */
  async finish(): Promise<void> {
    const session = this._session();
    if (!session || session.finishedAt || !session.remoteId) return;
    const remoteId = session.remoteId;
    const toMark = (q: QuizQuestion, i: number) =>
      session.answers[i] !== null && q.remoteId !== undefined && !q.marked;
    this._status.set('finishing');

    const marked = await Promise.allSettled(
      session.questions.map((q, i) =>
        toMark(q, i)
          ? this.api.evaluate({
              quiz_session_id: remoteId,
              question_id: q.remoteId!,
              student_answer: LETTERS[session.answers[i]!],
            })
          : Promise.resolve(null),
      ),
    );
    const results = await this.api.quizResults(remoteId).catch(() => null);
    const questions = session.questions.map((q, i): QuizQuestion => {
      const outcome = marked[i];
      const evaluation = outcome.status === 'fulfilled' ? outcome.value : null;
      const fromResults = results?.questions.find((r) => r.id === q.remoteId);
      const correct = evaluation?.correct_answer ?? fromResults?.correct_answer;
      const explanation =
        evaluation?.explanation ?? fromResults?.explanation ?? q.explanation ?? undefined;
      return {
        ...q,
        correctIndex: correct ? optionIndex(correct, q.options) : q.correctIndex,
        ...(explanation ? { explanation } : {}),
        ...(evaluation || q.marked ? { marked: true as const } : {}),
      };
    });
    const failed = questions.some((q, i) => toMark(q, i));
    this.saveSession({
      ...session,
      questions,
      ...(failed ? {} : { finishedAt: new Date().toISOString() }),
    });
    this._status.set(failed ? 'error' : 'idle');
    if (failed) throw new Error('Some answers could not be marked');
  }

  /** "Try again": a new quiz on the same books, chapters, level and size. */
  retry(): Promise<void> {
    const session = this._session();
    if (!session) return Promise.resolve();
    if (session.kind === 'weak') return this.startWeakPoints(session.questions.length);
    return this.generate(
      session.bookIds,
      session.chapterIds ?? [],
      session.difficulty,
      session.questions.length,
    );
  }

  /** A quiz on the student's weak points (`POST /quiz/generate/weak-points`). */
  async startWeakPoints(questions: number = QUIZ_LIMITS.perChapter): Promise<void> {
    this.mode = 'weak';
    await this.run(async (phone) => {
      const quiz = await this.api.generateWeakPointQuiz({
        phone,
        num_questions: questions,
        difficulty: this._draft().difficulty,
        max_weak_points: 10,
      });
      return { ...toSession(quiz, [], this._draft().difficulty), kind: 'weak' as const };
    });
  }

  /** Leaves the quiz without results. */
  discard(): void {
    this.saveSession(null);
  }

  /** Library entry of a book or chapter id. */
  bookOf(id: string): LibraryBook | undefined {
    return this.lib.bookOf(id);
  }

  private generate(
    bookIds: readonly string[],
    chapterIds: readonly string[],
    difficulty: Difficulty,
    count: number,
  ): Promise<void> {
    const numbers = chapterIds
      .map(
        (id) =>
          this.library()
            .flatMap((b) => b.chapters)
            .find((c) => c.id === id)?.number,
      )
      .filter((n): n is number => n !== undefined);
    return this.run(async (phone) => {
      const quiz = await this.api.generateQuiz({
        phone,
        selected_books: bookIds,
        selected_chapters: [...new Set(numbers)],
        num_questions: count,
        difficulty,
      });
      return toSession(quiz, chapterIds, difficulty, bookIds);
    });
  }

  private async countPassages(
    parts: readonly { book: string; chapters: readonly number[] }[],
  ): Promise<void> {
    // The library also changes when chapters load: nothing to do if the choice is the same.
    const key = parts.map((p) => `${p.book}:${p.chapters.join(',')}`).join('|');
    if (key === this.countKey) return;
    this.countKey = key;
    const run = ++this.countRun;
    this._available.set(null);
    if (!parts.length) return;
    try {
      const counts = await Promise.all(parts.map((p) => this.countOf(p.book, p.chapters)));
      if (run === this.countRun) this._available.set(counts.reduce((sum, n) => sum + n, 0));
    } catch {
      // Unknown: no warning is shown, and the next change asks again.
      if (run === this.countRun) this.countKey = '';
    }
  }

  private countOf(book: string, chapters: readonly number[]): Promise<number> {
    const key = `${book}:${chapters.join(',')}`;
    let pending = this.counts.get(key);
    if (!pending) {
      pending = this.api.chunkCount(book, chapters).then((res) => res.available_chunks);
      pending.catch(() => this.counts.delete(key));
      this.counts.set(key, pending);
    }
    return pending;
  }

  private async run(make: (phone: string) => Promise<QuizSession>): Promise<void> {
    this.saveSession(null);
    this._status.set('starting');
    try {
      const session = await make(await this.aiUser.ensure());
      if (!session.questions.length) throw new Error('The quiz has no questions');
      this.saveSession(session);
      this._status.set('idle');
    } catch (error) {
      this._status.set('error');
      throw error;
    }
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

function toSession(
  quiz: AiQuiz,
  chapterIds: readonly string[],
  difficulty: Difficulty,
  bookIds?: readonly string[],
): QuizSession {
  const questions = quiz.questions.map((q): QuizQuestion => ({
    id: `${quiz.quiz_session_id}-${q.id}`,
    remoteId: q.id,
    text: q.question,
    options: q.options.map(stripLetter),
    // Unknown until the answers are marked.
    correctIndex: -1,
    bookId: q.book_name,
    chapterId: '',
  }));
  return {
    id: quiz.quiz_session_id,
    remoteId: quiz.quiz_session_id,
    bookIds: bookIds?.length ? [...bookIds] : [...new Set(questions.map((q) => q.bookId))],
    chapterIds: [...chapterIds],
    difficulty,
    questions,
    answers: questions.map(() => null),
    current: 0,
    startedAt: new Date().toISOString(),
  };
}

/** "B) Some text" -> "Some text". */
export function stripLetter(option: string): string {
  return option.replace(/^\s*[A-H][).:-]\s*/, '');
}

/** Index of the right option from the server's answer ("B) Some text", "B" or the text). */
export function optionIndex(answer: string, options: readonly string[]): number {
  const letter = /^\s*([A-H])(?:[).:-]|\s*$)/.exec(answer)?.[1];
  if (letter) return LETTERS.indexOf(letter);
  const text = stripLetter(answer).trim().toLowerCase();
  return options.findIndex((o) => o.trim().toLowerCase() === text);
}

function readSession(): QuizSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as QuizSession) : null;
  } catch {
    return null;
  }
}
