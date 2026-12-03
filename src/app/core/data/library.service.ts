import { inject, Injectable, signal } from '@angular/core';
import { AiApi, ALL_BOOKS } from '@core/api/ai-api';
import { AiChapter } from '@core/api/ai-api.models';
import { Chapter, LibraryBook } from './quiz.models';

export type LoadState = 'loading' | 'ready' | 'error';

/** Display title of a server book name: "General_Surgery_2021" -> "General Surgery 2021". */
export function bookTitle(name: string): string {
  return name.replace(/_+/g, ' ').replace(/\s+/g, ' ').trim() || name;
}

/** Id of a chapter in the app: book name and chapter number. */
export function chapterId(bookId: string, number: number): string {
  return `${bookId}::${number}`;
}

/**
 * The books of the AI service (`GET /books`), with their chapters loaded when a book is
 * first needed (`GET /books/{book}/chapters`). A book without chapters is used whole.
 */
@Injectable({ providedIn: 'root' })
export class LibraryService {
  private readonly api = inject(AiApi);
  private readonly _books = signal<readonly LibraryBook[]>([]);
  private readonly _state = signal<LoadState>('loading');
  private readonly chaptersLoaded = new Map<string, Promise<void>>();

  readonly books = this._books.asReadonly();
  readonly state = this._state.asReadonly();

  constructor() {
    void this.reload();
  }

  async reload(): Promise<void> {
    this._state.set('loading');
    try {
      const names = await this.api.books();
      this._books.set(
        names
          .filter((name) => name !== ALL_BOOKS)
          .map((name) => ({
            id: name,
            title: bookTitle(name),
            subject: bookTitle(name),
            chapters: [],
          })),
      );
      this._state.set('ready');
    } catch {
      this._state.set('error');
    }
  }

  book(id: string): LibraryBook | undefined {
    return this._books().find((b) => b.id === id);
  }

  /** Book of a book id or of one of its chapter ids. */
  bookOf(id: string): LibraryBook | undefined {
    return this._books().find((b) => b.id === id || b.chapters.some((c) => c.id === id));
  }

  /** Loads the chapters of these books once; failures leave the book whole. */
  loadChapters(ids: readonly string[]): Promise<void> {
    return Promise.all(
      ids.map((id) => {
        let pending = this.chaptersLoaded.get(id);
        if (!pending) {
          pending = this.api
            .chapters(id)
            .then((res) =>
              this.setChapters(
                id,
                res.chapters.map((c, i) => toChapter(id, c, i)),
              ),
            )
            .catch(() => {
              this.chaptersLoaded.delete(id);
            });
          this.chaptersLoaded.set(id, pending);
        }
        return pending;
      }),
    ).then(() => undefined);
  }

  private setChapters(id: string, chapters: Chapter[]): void {
    this._books.update((books) => books.map((b) => (b.id === id ? { ...b, chapters } : b)));
  }
}

function toChapter(bookId: string, raw: AiChapter | string, index: number): Chapter {
  const number =
    typeof raw === 'string' ? index + 1 : (raw.chapter_number ?? raw.number ?? index + 1);
  const title = typeof raw === 'string' ? raw : (raw.chapter_title ?? raw.title ?? `${number}`);
  return { id: chapterId(bookId, number), number, title };
}
