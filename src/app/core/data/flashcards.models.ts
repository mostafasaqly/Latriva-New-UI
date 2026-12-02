/** A spaced-repetition card: a short question and its answer, from one chapter. */
export interface Flashcard {
  readonly id: string;
  readonly front: string;
  readonly back: string;
  readonly bookId: string;
  readonly chapterId: string;
}

export type CardRating = 'knew' | 'forgot';

/** One run through a set of cards. */
export interface FlashcardSession {
  readonly id: string;
  readonly cards: readonly Flashcard[];
  /** Rating per card (null = not reached yet). */
  readonly ratings: readonly (CardRating | null)[];
  readonly current: number;
  /** The current card shows its answer. */
  readonly flipped: boolean;
  readonly startedAt: string;
  readonly finishedAt?: string;
}
