import { Chapter, LibraryBook } from './quiz.models';

export type Priority = 'high' | 'medium' | 'low';
export const PRIORITIES: readonly Priority[] = ['high', 'medium', 'low'];

/** A chapter where the student keeps making mistakes (API shape). */
export interface WeakChapterStats {
  readonly chapterId: string;
  /** Share of right answers, 0–100. */
  readonly accuracy: number;
  /** Spaced-repetition mastery, 0–100. */
  readonly mastery: number;
  readonly missed: number;
  readonly answered: number;
  /** ISO date of the last practice. */
  readonly lastPracticed: string;
  readonly topics: readonly string[];
}

/** Stats joined with their book and chapter, and ranked. */
export interface WeakChapter extends WeakChapterStats {
  readonly book: LibraryBook;
  readonly chapter: Chapter;
  readonly priority: Priority;
}
