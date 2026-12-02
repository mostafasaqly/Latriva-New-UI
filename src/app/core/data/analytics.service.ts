import { computed, inject, Injectable, signal } from '@angular/core';
import { StudentAnalytics } from './analytics.models';
import { LIBRARY_MOCK } from './mock/library.mock';
import { analyticsMock } from './mock/analytics.mock';
import { Chapter, LibraryBook } from './quiz.models';
import { StudentService } from './student.service';

export interface ChapterRef {
  readonly book: LibraryBook;
  readonly chapter: Chapter;
}

/**
 * The student's learning analytics. TEMPORARY: mock data until the API exists. Study minutes
 * per day come from the dashboard data, so both pages show the same week.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly student = inject(StudentService).dashboard;
  private readonly library = LIBRARY_MOCK;

  readonly data = signal<StudentAnalytics>(analyticsMock()).asReadonly();

  /** Minutes per day, last 7 days (oldest first), and the daily goal. */
  readonly week = computed(() => this.student().week);
  readonly dailyGoal = computed(() => this.student().dailyGoalMinutes);

  readonly weekStats = computed(() => {
    const week = this.week();
    const goal = this.dailyGoal();
    const best = week.reduce((a, b) => (b.minutes > a.minutes ? b : a), week[0]);
    return {
      total: week.reduce((sum, day) => sum + day.minutes, 0),
      best,
      goalMet: week.filter((day) => day.minutes >= goal).length,
      days: week.length,
      averageSession: this.data().averageSessionMinutes,
    };
  });

  book(id: string): LibraryBook | undefined {
    return this.library.find((b) => b.id === id);
  }

  chapter(chapterId: string): ChapterRef | undefined {
    const book = this.library.find((b) => chapterId.startsWith(b.id + '-'));
    const chapter = book?.chapters.find((c) => c.id === chapterId);
    return book && chapter ? { book, chapter } : undefined;
  }
}
