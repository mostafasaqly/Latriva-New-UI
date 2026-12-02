export type Difficulty = 'easy' | 'medium' | 'hard';

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export interface Chapter {
  readonly id: string;
  /** Position in the book (1-based). */
  readonly number: number;
  readonly title: string;
  /** The student scores low on it (shown as "Weak"). */
  readonly weak?: boolean;
}

/** A book of the student's library, with its chapters. */
export interface LibraryBook {
  readonly id: string;
  readonly title: string;
  readonly chapters: readonly Chapter[];
}

/** Choices made in the quiz setup wizard. */
export interface QuizDraft {
  readonly bookIds: readonly string[];
  readonly chapterIds: readonly string[];
  readonly difficulty: Difficulty;
  /** Requested count; the effective count is clamped to what the chapters allow. */
  readonly questions: number;
}
