import { computed, inject, Injectable, signal } from '@angular/core';
import { Language, LanguageService } from '@core/i18n/language.service';
import { LIBRARY_MOCK } from './mock/library.mock';
import { chapterReview, REVIEW_REQUEST_MOCK } from './mock/review.mock';
import { LibraryBook } from './quiz.models';
import { ReviewRequest, ReviewSheet } from './review.models';

/** How much of each section a sheet keeps. */
export const REVIEW_LIMITS = { concepts: 4, facts: 6, definitions: 4, flow: 9 } as const;

/** Fake generation time, so the loading state can be seen. */
const GENERATE_MS = 900;

/**
 * Last Night Review: the choices on the page (draft) and the sheet made from them.
 * The sheet only changes on `generate()`. TEMPORARY: mock content until the API exists.
 */
@Injectable({ providedIn: 'root' })
export class ReviewService {
  readonly library = signal<readonly LibraryBook[]>(LIBRARY_MOCK).asReadonly();

  private readonly _draft = signal<ReviewRequest>({
    ...REVIEW_REQUEST_MOCK,
    language: inject(LanguageService).language(),
  });
  private readonly _sheet = signal<ReviewSheet>(buildSheet(this._draft(), this.library()));
  private readonly _generating = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  readonly draft = this._draft.asReadonly();
  readonly sheet = this._sheet.asReadonly();
  readonly generating = this._generating.asReadonly();

  readonly book = computed(() => this.bookOf(this._draft().bookId));
  /** Chosen chapters, in book order. */
  readonly chapters = computed(() => {
    const ids = new Set(this._draft().chapterIds);
    return this.book()?.chapters.filter((ch) => ids.has(ch.id)) ?? [];
  });

  bookOf(id: string): LibraryBook | undefined {
    return this.library().find((book) => book.id === id);
  }

  /** Another book starts with no chapters (the whole book). */
  setBook(bookId: string): void {
    if (bookId === this._draft().bookId || !this.bookOf(bookId)) return;
    this._draft.update((draft) => ({ ...draft, bookId, chapterIds: [] }));
  }

  toggleChapter(id: string): void {
    this._draft.update((draft) => ({
      ...draft,
      chapterIds: draft.chapterIds.includes(id)
        ? draft.chapterIds.filter((c) => c !== id)
        : [...draft.chapterIds, id],
    }));
  }

  setLanguage(language: Language): void {
    this._draft.update((draft) => ({ ...draft, language }));
  }

  /** Builds a new sheet from the draft. Resolves once it is shown. */
  generate(): Promise<void> {
    clearTimeout(this.timer);
    this._generating.set(true);
    return new Promise((resolve) => {
      this.timer = setTimeout(() => {
        this._sheet.set(buildSheet(this._draft(), this.library()));
        this._generating.set(false);
        resolve();
      }, GENERATE_MS);
    });
  }
}

/** Merges the chapters' content into one sheet (no chapters = every chapter of the book). */
export function buildSheet(request: ReviewRequest, library: readonly LibraryBook[]): ReviewSheet {
  const book = library.find((b) => b.id === request.bookId);
  const ids = new Set(request.chapterIds);
  const chapters = (book?.chapters ?? []).filter((ch) => !ids.size || ids.has(ch.id));
  const parts = chapters.map((chapter) => ({
    chapter,
    review: chapterReview(chapter, request.language),
  }));

  return {
    ...request,
    // Book order; stays empty for "the whole book".
    chapterIds: ids.size ? chapters.map((ch) => ch.id) : [],
    concepts: parts.flatMap((p) => p.review.concepts).slice(0, REVIEW_LIMITS.concepts),
    facts: parts
      .flatMap((p) => p.review.facts.map((fact) => ({ ...fact, chapter: p.chapter.number })))
      .slice(0, REVIEW_LIMITS.facts),
    definitions: parts.flatMap((p) => p.review.definitions).slice(0, REVIEW_LIMITS.definitions),
    recap: parts.map((p) => p.review.recap).join(' '),
    flow: parts.flatMap((p) => p.review.flow).slice(0, REVIEW_LIMITS.flow),
  };
}
