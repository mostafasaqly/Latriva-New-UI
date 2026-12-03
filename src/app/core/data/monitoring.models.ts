/**
 * Shapes the teacher and parent monitoring pages read. The future API should return these
 * (or be mapped to them).
 */
import { Tone } from '@shared/utils/tone';
import { StudyDay } from './student.models';

/** How a linked student is doing, from their accuracy (see `statusOf`). */
export type PerformanceStatus = 'needsAttention' | 'onTrack' | 'excelling';

export interface MonitoredQuiz {
  readonly id: string;
  readonly subject: string;
  /** ISO date-time. */
  readonly at: string;
  /** 0–100. */
  readonly score: number;
}

export interface MonitoredWeakChapter {
  readonly id: string;
  readonly title: string;
  readonly subject: string;
  /** 0–100. */
  readonly accuracy: number;
}

/** A student as their teacher or parent sees them. */
export interface MonitoredStudent {
  readonly id: string;
  readonly name: string;
  readonly grade: number;
  /** Colour of the avatar initial, so a student keeps it on every page. */
  readonly tone: Tone;
  /** Accuracy over all answers, 0–100. */
  readonly accuracy: number;
  /** Points vs last week. */
  readonly accuracyDelta: number;
  readonly streakDays: number;
  /** Minutes studied on each of the last 7 days, oldest first. */
  readonly week: readonly StudyDay[];
  /** This week's quizzes, newest first. */
  readonly quizzes: readonly MonitoredQuiz[];
  /** Lowest accuracy first. */
  readonly weakChapters: readonly MonitoredWeakChapter[];
}

/** A student with the figures every page derives from the raw data. */
export interface StudentSummary extends MonitoredStudent {
  readonly status: PerformanceStatus;
  readonly weekMinutes: number;
  /** Average score of this week's quizzes, 0–100 (0 when there were none). */
  readonly quizAverage: number;
}
