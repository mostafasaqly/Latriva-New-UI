/** Shapes the student pages read. The future API should return these (or be mapped to them). */

export interface WeakTopic {
  readonly id: string;
  readonly name: string;
  readonly subject: string;
  readonly chapter: number;
  /** Mastery, 0–100. */
  readonly score: number;
}

export type ActivityKind = 'quiz' | 'chat' | 'flashcards' | 'lastNightReview';

export interface Activity {
  readonly id: string;
  readonly kind: ActivityKind;
  /** ISO date-time. */
  readonly at: string;
  /** Subject or book the activity was about. */
  readonly subject?: string;
  readonly count?: number;
  /** Quiz score, 0–100. */
  readonly score?: number;
}

export interface StudyDay {
  /** ISO date (yyyy-mm-dd). */
  readonly date: string;
  readonly minutes: number;
}

export interface StudentDashboard {
  readonly streakDays: number;
  readonly quizzesCompleted: number;
  readonly quizzesThisWeek: number;
  /** 0–100. */
  readonly averageScore: number;
  /** Points vs last week. */
  readonly averageScoreDelta: number;
  readonly dueCards: number;
  readonly dailyGoalMinutes: number;
  /** Oldest first, the last entry is today. */
  readonly week: readonly StudyDay[];
  readonly weakTopics: readonly WeakTopic[];
  readonly activity: readonly Activity[];
}
