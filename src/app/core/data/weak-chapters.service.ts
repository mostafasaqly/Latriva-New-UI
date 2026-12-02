import { computed, Injectable, signal } from '@angular/core';
import { LIBRARY_MOCK } from './mock/library.mock';
import { weakChaptersMock } from './mock/weak-chapters.mock';
import { Priority, WeakChapter, WeakChapterStats } from './weak-chapters.models';

/** Below 60% accuracy a chapter is high priority, below 70% medium, else low. */
export function priorityOf(accuracy: number): Priority {
  return accuracy < 60 ? 'high' : accuracy < 70 ? 'medium' : 'low';
}

/**
 * The student's weak chapters, lowest accuracy first. TEMPORARY: mock stats until the API
 * exists; the page only reads `chapters`.
 */
@Injectable({ providedIn: 'root' })
export class WeakChaptersService {
  private readonly stats = signal<readonly WeakChapterStats[]>(weakChaptersMock());
  readonly library = signal(LIBRARY_MOCK).asReadonly();

  readonly chapters = computed<WeakChapter[]>(() =>
    this.stats()
      .flatMap((stats) => {
        const book = this.library().find((b) => stats.chapterId.startsWith(b.id + '-'));
        const chapter = book?.chapters.find((c) => c.id === stats.chapterId);
        return book && chapter
          ? [{ ...stats, book, chapter, priority: priorityOf(stats.accuracy) }]
          : [];
      })
      .sort((a, b) => a.accuracy - b.accuracy),
  );
}
