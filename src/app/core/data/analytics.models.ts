/** Shapes the student Analytics page reads (API shape). */

export type KpiKey = 'quizzes' | 'questions' | 'accuracy' | 'studyTime';

export interface Kpi {
  readonly key: KpiKey;
  /** Count, percent (accuracy) or minutes (study time). */
  readonly value: number;
  /** Change vs last week, same unit as `value`. */
  readonly delta: number;
  /** Recent values, oldest first, for the sparkline. */
  readonly trend: readonly number[];
}

export interface WeeklyAccuracy {
  /** ISO date of the week's first day. */
  readonly week: string;
  /** 0–100. */
  readonly accuracy: number;
}

export interface BookMastery {
  readonly bookId: string;
  /** 0–100. */
  readonly mastery: number;
}

export interface Improvement {
  readonly chapterId: string;
  /** Accuracy points gained. */
  readonly points: number;
  readonly weeks: number;
}

export type PlanKind = 'review' | 'quiz' | 'chat' | 'flashcards';

/** One session of next week's plan. `title` picks the text in `analytics.plan.titles`. */
export interface PlanSession {
  readonly id: string;
  readonly kind: PlanKind;
  readonly title: 'review' | 'quiz' | 'askAi' | 'flashcards' | 'practice' | 'checkup';
  /** Chapter the session is about, when it has one. */
  readonly chapterId?: string;
  /** Cards or questions. */
  readonly count?: number;
  readonly minutes: number;
}

export interface StudentAnalytics {
  readonly kpis: readonly Kpi[];
  /** Oldest first. */
  readonly accuracy: readonly WeeklyAccuracy[];
  readonly accuracyGoal: number;
  readonly mastery: readonly BookMastery[];
  readonly improvement: Improvement;
  readonly averageSessionMinutes: number;
  /** Chapters the advice cards point at (each has a tip in the translations). */
  readonly focusChapterIds: readonly string[];
  /** One session per day, starting tomorrow. */
  readonly plan: readonly PlanSession[];
}
