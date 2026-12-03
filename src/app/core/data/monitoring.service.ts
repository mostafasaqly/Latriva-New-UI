import { computed, inject, Injectable } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { monitoringMock } from './mock/monitoring.mock';
import {
  MonitoredQuiz,
  MonitoredStudent,
  MonitoredWeakChapter,
  PerformanceStatus,
  StudentSummary,
} from './monitoring.models';
import { StudyDay } from './student.models';

/** Below 60% accuracy a student needs attention; from 85% they are excelling. */
export function statusOf(accuracy: number): PerformanceStatus {
  return accuracy < 60 ? 'needsAttention' : accuracy >= 85 ? 'excelling' : 'onTrack';
}

export function summarize(student: MonitoredStudent): StudentSummary {
  const scores = student.quizzes.map((q) => q.score);
  return {
    ...student,
    status: statusOf(student.accuracy),
    weekMinutes: student.week.reduce((sum, day) => sum + day.minutes, 0),
    quizAverage: scores.length
      ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
      : 0,
  };
}

export interface MonitoringTotals {
  readonly students: number;
  readonly averageAccuracy: number;
  /** Average minutes studied this week per student. */
  readonly averageMinutes: number;
  readonly needAttention: number;
}

export interface StudentQuiz extends MonitoredQuiz {
  readonly student: StudentSummary;
}

export interface StudentWeakChapter extends MonitoredWeakChapter {
  readonly student: StudentSummary;
}

/**
 * Students linked to the signed-in teacher or parent, with the class-wide figures of the
 * overview. TEMPORARY: mock data until the API exists; pages only read the signals.
 */
@Injectable({ providedIn: 'root' })
export class MonitoringService {
  private readonly role = inject(AuthService).role;

  readonly students = computed<StudentSummary[]>(() => {
    const role = this.role();
    return role ? monitoringMock(role).map(summarize) : [];
  });

  readonly totals = computed<MonitoringTotals>(() => {
    const list = this.students();
    const average = (values: number[]) =>
      values.length ? Math.round(values.reduce((sum, v) => sum + v, 0) / values.length) : 0;
    return {
      students: list.length,
      averageAccuracy: average(list.map((s) => s.accuracy)),
      averageMinutes: average(list.map((s) => s.weekMinutes)),
      needAttention: list.filter((s) => s.status === 'needsAttention').length,
    };
  });

  /** Minutes studied by all students together on each of the last 7 days. */
  readonly week = computed<StudyDay[]>(() => {
    const [first, ...rest] = this.students();
    if (!first) return [];
    return first.week.map((day, i) => ({
      date: day.date,
      minutes: rest.reduce((sum, s) => sum + (s.week[i]?.minutes ?? 0), day.minutes),
    }));
  });

  /** Every quiz of the week, newest first. */
  readonly quizzes = computed<StudentQuiz[]>(() =>
    this.students()
      .flatMap((student) => student.quizzes.map((quiz) => ({ ...quiz, student })))
      .sort((a, b) => b.at.localeCompare(a.at)),
  );

  /** Every weak chapter of every student, lowest accuracy first. */
  readonly weakChapters = computed<StudentWeakChapter[]>(() =>
    this.students()
      .flatMap((student) => student.weakChapters.map((chapter) => ({ ...chapter, student })))
      .sort((a, b) => a.accuracy - b.accuracy),
  );

  student(id: string | null | undefined): StudentSummary | undefined {
    return this.students().find((s) => s.id === id);
  }
}
