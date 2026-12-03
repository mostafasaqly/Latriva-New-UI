import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { AiApi } from '@core/api/ai-api';
import { AiReview } from '@core/api/ai-api.models';
import { Language, LanguageService } from '@core/i18n/language.service';
import { LibraryService } from './library.service';
import { LibraryBook } from './quiz.models';
import { ReviewRequest, ReviewSheet } from './review.models';

/**
 * Last Night Review: the choices on the page (draft) and the sheet made from them by the AI
 * service (`/books/{book}/review` for the whole book, `/books/{book}/chapters/{n}/review` per
 * chapter). Reviews the server already wrote (`GET /books/{book}/reviews`) are used as they
 * are; only the missing ones are asked for. The sheet only changes on `generate()`.
 */
@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly api = inject(AiApi);
  private readonly lib = inject(LibraryService);

  readonly library = this.lib.books;

  private readonly _draft = signal<ReviewRequest>({
    bookId: '',
    chapterIds: [],
    language: inject(LanguageService).language(),
  });
  private readonly _sheet = signal<ReviewSheet>(emptySheet(this._draft()));
  private readonly _generating = signal(false);
  private readonly _error = signal(false);
  private run = 0;

  readonly draft = this._draft.asReadonly();
  readonly sheet = this._sheet.asReadonly();
  readonly generating = this._generating.asReadonly();
  /** The last sheet could not be made. */
  readonly error = this._error.asReadonly();

  readonly book = computed(() => this.bookOf(this._draft().bookId));
  /** Chosen chapters, in book order. */
  readonly chapters = computed(() => {
    const ids = new Set(this._draft().chapterIds);
    return this.book()?.chapters.filter((ch) => ids.has(ch.id)) ?? [];
  });

  constructor() {
    // Once the books are known, start on the first one and make its sheet.
    effect(() => {
      const first = this.library()[0];
      untracked(() => {
        if (!first || this._draft().bookId) return;
        this._draft.update((draft) => ({ ...draft, bookId: first.id }));
        void this.lib.loadChapters([first.id]);
        void this.generate();
      });
    });
  }

  bookOf(id: string): LibraryBook | undefined {
    return this.lib.book(id);
  }

  /** Another book starts with no chapters (the whole book). */
  setBook(bookId: string): void {
    if (bookId === this._draft().bookId || !this.bookOf(bookId)) return;
    this._draft.update((draft) => ({ ...draft, bookId, chapterIds: [] }));
    void this.lib.loadChapters([bookId]);
  }

  toggleChapter(id: string): void {
    this._draft.update((draft) => ({
      ...draft,
      chapterIds: draft.chapterIds.includes(id)
        ? draft.chapterIds.filter((c) => c !== id)
        : [...draft.chapterIds, id],
    }));
  }

  /** Another language remakes the sheet at once: it is the same review, only translated. */
  setLanguage(language: Language): void {
    if (language === this._draft().language) return;
    this._draft.update((draft) => ({ ...draft, language }));
    void this.generate();
  }

  /** Makes a new sheet from the draft. Resolves once it is shown (or failed). */
  async generate(): Promise<void> {
    const request = { ...this._draft(), chapterIds: this.chapters().map((c) => c.id) };
    if (!request.bookId) return;
    const run = ++this.run;
    this._generating.set(true);
    this._error.set(false);
    try {
      const numbers = this.chapters().map((c) => c.number);
      const stored = await this.api
        .reviews(request.bookId, request.language)
        .then((res) => res.reviews)
        .catch(() => []);
      const reviews = await Promise.all(
        (numbers.length ? numbers : [0]).map(
          (n) =>
            stored.find((r) => r.chapter_number === n) ??
            (n
              ? this.api.chapterReview(request.bookId, n, request.language)
              : this.api.bookReview(request.bookId, request.language)),
        ),
      );
      // A newer request replaced this one while it was running.
      if (run !== this.run) return;
      this._sheet.set(buildSheet(request, reviews));
    } catch {
      if (run === this.run) this._error.set(true);
    } finally {
      if (run === this.run) this._generating.set(false);
    }
  }
}

/** Merges the reviews of the chapters (or the whole book) into one sheet. */
export function buildSheet(request: ReviewRequest, reviews: readonly AiReview[]): ReviewSheet {
  return {
    ...request,
    concepts: reviews.flatMap((r) =>
      (r.content.key_concepts ?? []).map((c) => ({ title: c.title, text: c.summary })),
    ),
    facts: reviews.flatMap((r) =>
      (r.content.high_yield_facts ?? []).map((text) => ({ text, chapter: r.chapter_number })),
    ),
    definitions: reviews.flatMap((r) =>
      Object.entries(r.content.definitions ?? {}).map(([term, text]) => ({ term, text })),
    ),
    recap: reviews
      .map((r) => r.content.quick_recap)
      .filter(Boolean)
      .join('\n\n'),
    // The AI service does not draw a process flow (yet).
    flow: [],
  };
}

function emptySheet(request: ReviewRequest): ReviewSheet {
  return { ...request, concepts: [], facts: [], definitions: [], recap: '', flow: [] };
}
