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
  /** Short subject name ("Biology"), for compact titles. */
  readonly subject: string;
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

/** One multiple-choice question of a quiz. */
export interface QuizQuestion {
  readonly id: string;
  /** Question id on the AI service. */
  readonly remoteId?: number;
  readonly text: string;
  readonly options: readonly string[];
  /** -1 until the answers are marked. */
  readonly correctIndex: number;
  readonly bookId: string;
  /** Empty when the question is about the whole book. */
  readonly chapterId: string;
  /** Why the right answer is right (shown on the results page). */
  readonly explanation?: string;
  /** The AI service has marked the student's answer (it is not sent again). */
  readonly marked?: true;
}

/** A quiz being taken (or just finished). */
export interface QuizSession {
  readonly id: string;
  /** quiz_session_id on the AI service. */
  readonly remoteId?: string;
  readonly bookIds: readonly string[];
  /** Chapters the quiz was made from (empty = whole books), for "Try again". */
  readonly chapterIds?: readonly string[];
  /** 'weak': made from the student's weak points, not from chosen books. */
  readonly kind?: 'weak';
  readonly difficulty: Difficulty;
  readonly questions: readonly QuizQuestion[];
  /** Picked option per question, `null` while unanswered. */
  readonly answers: readonly (number | null)[];
  /** Index of the question on screen. */
  readonly current: number;
  readonly startedAt: string;
  readonly finishedAt?: string;
}
