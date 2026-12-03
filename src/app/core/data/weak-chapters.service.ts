import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { AiApi } from '@core/api/ai-api';
import { AiWeakChapter, AiWeakPoint } from '@core/api/ai-api.models';
import { AiUser } from '@core/api/ai-user';
import { bookTitle, chapterId, LibraryService, LoadState } from './library.service';
import { Chapter, LibraryBook } from './quiz.models';
import { Priority, WeakChapter } from './weak-chapters.models';

/** Below 60% accuracy a chapter is high priority, below 70% medium, else low. */
export function priorityOf(accuracy: number): Priority {
  return accuracy < 60 ? 'high' : accuracy < 70 ? 'medium' : 'low';
}

/** Topics shown on a card: the first questions the student got wrong, shortened. */
const TOPICS = 4;
const TOPIC_LENGTH = 70;

/**
 * The student's weak chapters, lowest accuracy first, from the AI service's weak points
 * (`GET /users/{phone}/weak-points`): wrong quiz answers and questions the books could not
 * answer, grouped by book and chapter. A point without a chapter counts for the whole book
 * (chapter number 0).
 *
 * When `GET /users/{phone}/weak-chapters` lists chapters, its order (most failures across
 * every quiz and question, not only the points read here) ranks them; otherwise the lowest
 * accuracy comes first. That list skips points without a chapter number, so it stays empty
 * while the books have no chapters.
 */
@Injectable({ providedIn: 'root' })
export class WeakChaptersService {
  private readonly api = inject(AiApi);
  private readonly aiUser = inject(AiUser);
  private readonly lib = inject(LibraryService);

  private readonly points = signal<readonly AiWeakPoint[]>([]);
  private readonly ranking = signal<readonly AiWeakChapter[]>([]);
  private readonly _state = signal<LoadState>('loading');

  readonly library = this.lib.books;
  readonly state = this._state.asReadonly();

  readonly chapters = computed<WeakChapter[]>(() =>
    rankChapters(
      groupPoints(this.points(), (id) => this.lib.book(id)),
      this.ranking(),
    ),
  );

  constructor() {
    effect(() => {
      const phone = this.aiUser.phone();
      untracked(() => (phone ? void this.reload() : this.points.set([])));
    });
  }

  async reload(): Promise<void> {
    this._state.set('loading');
    try {
      const phone = await this.aiUser.ensure();
      const [res, ranked] = await Promise.all([
        this.api.weakPoints(phone, 100),
        // Only the order: the page still works without it.
        this.api.weakChapters(phone, 100).catch(() => null),
      ]);
      this.points.set(res.weak_points);
      this.ranking.set(ranked?.weak_chapters ?? []);
      this._state.set('ready');
    } catch {
      this._state.set('error');
    }
  }
}

export function groupPoints(
  points: readonly AiWeakPoint[],
  findBook: (id: string) => LibraryBook | undefined,
): WeakChapter[] {
  const groups = new Map<string, AiWeakPoint[]>();
  for (const point of points) {
    const key = `${point.book_name}::${point.chapter_number ?? 0}`;
    groups.set(key, [...(groups.get(key) ?? []), point]);
  }
  return [...groups.values()].map((list) => {
    const first = list[0];
    const number = first.chapter_number ?? 0;
    const book: LibraryBook = findBook(first.book_name) ?? {
      id: first.book_name,
      title: bookTitle(first.book_name),
      subject: bookTitle(first.book_name),
      chapters: [],
    };
    const chapter: Chapter = book.chapters.find((c) => c.number === number) ?? {
      // Empty id: practising it means a quiz on the whole book.
      id: number ? chapterId(book.id, number) : '',
      number,
      title: first.chapter_title ?? book.title,
    };
    const missed = list.reduce((sum, p) => sum + p.fail_count, 0);
    const answered = missed + list.reduce((sum, p) => sum + p.pass_count, 0);
    const accuracy = answered ? Math.round(((answered - missed) / answered) * 100) : 0;
    const lastSeen =
      list
        .map((p) => p.last_seen)
        .sort()
        .at(-1) ?? first.last_seen;
    return {
      chapterId: chapter.id,
      accuracy,
      // The AI service has no spaced-repetition mastery: accuracy stands in for it.
      mastery: accuracy,
      missed,
      answered,
      lastPracticed: lastSeen.slice(0, 10),
      topics: list.slice(0, TOPICS).map((p) => shorten(p.original_question)),
      book,
      chapter,
      priority: priorityOf(accuracy),
    };
  });
}

/** The server's ranking first (in its order), then the rest by lowest accuracy. */
export function rankChapters(
  chapters: readonly WeakChapter[],
  ranking: readonly AiWeakChapter[],
): WeakChapter[] {
  const rank = new Map<string, number>();
  ranking.forEach((row, i) => {
    const key = `${row.book_name ?? ''}::${row.chapter_number ?? 0}`;
    if (!rank.has(key)) rank.set(key, i);
  });
  const rankOf = (c: WeakChapter) =>
    rank.get(`${c.book.id}::${c.chapter.number}`) ?? Number.POSITIVE_INFINITY;
  return [...chapters].sort((a, b) => rankOf(a) - rankOf(b) || a.accuracy - b.accuracy);
}

function shorten(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > TOPIC_LENGTH ? clean.slice(0, TOPIC_LENGTH - 1).trimEnd() + '…' : clean;
}
