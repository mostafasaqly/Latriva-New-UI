import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { QuizService } from '@core/data/quiz.service';
import { Priority, PRIORITIES, WeakChapter } from '@core/data/weak-chapters.models';
import { WeakChaptersService } from '@core/data/weak-chapters.service';
import { Segmented, SegmentedItem } from '@shared/components/segmented/segmented';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { injectPlural } from '@shared/utils/plural';
import { WeakChapterCard } from './weak-chapter-card';
import { Select, SelectOption } from '@shared/components/select/select';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

const ALL = '';

/** Stitch: "Weak Chapters": chapters with the most mistakes, filterable, ranked by accuracy. */
@Component({
  selector: 'app-student-weak-chapters',
  imports: [Button, Icon, Select, SelectOption, TranslocoDirective, Segmented, StatCard, WeakChapterCard],
  providers: [provideTranslocoScope('student')],
  templateUrl: './weak-chapters.html',
  styleUrl: './weak-chapters.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeakChapters {
  private readonly router = inject(Router);
  private readonly quiz = inject(QuizService);
  private readonly weak = inject(WeakChaptersService);
  protected readonly plural = injectPlural();
  protected readonly state = this.weak.state;
  protected readonly chatLink = `${ROLE_HOME.student}/chat`;

  protected readonly course = signal(ALL);
  protected readonly book = signal(ALL);
  protected readonly priority = signal<Priority | typeof ALL>(ALL);

  /** Courses are the subjects of the books that have weak chapters. */
  protected readonly courses = computed(() => [
    ...new Set(this.weak.chapters().map((c) => c.book.subject)),
  ]);

  /** Books with weak chapters, within the chosen course. */
  protected readonly books = computed(() => {
    const seen = new Map<string, WeakChapter['book']>();
    for (const c of this.weak.chapters()) {
      if (!this.course() || c.book.subject === this.course()) seen.set(c.book.id, c.book);
    }
    return [...seen.values()];
  });

  protected readonly visible = computed(() =>
    this.weak
      .chapters()
      .filter(
        (c) =>
          (!this.course() || c.book.subject === this.course()) &&
          (!this.book() || c.book.id === this.book()) &&
          (!this.priority() || c.priority === this.priority()),
      ),
  );

  protected readonly averageAccuracy = computed(() => {
    const list = this.visible();
    return list.length ? Math.round(list.reduce((s, c) => s + c.accuracy, 0) / list.length) : 0;
  });
  protected readonly missed = computed(() => this.visible().reduce((s, c) => s + c.missed, 0));

  /** Questions missed per book in the visible chapters, most first. */
  protected readonly byBook = computed(() => {
    const totals = new Map<string, { title: string; missed: number }>();
    for (const c of this.visible()) {
      const row = totals.get(c.book.id) ?? { title: c.book.title, missed: 0 };
      totals.set(c.book.id, { ...row, missed: row.missed + c.missed });
    }
    const rows = [...totals.entries()].map(([id, row]) => ({ id, ...row }));
    const max = Math.max(1, ...rows.map((r) => r.missed));
    return rows
      .sort((a, b) => b.missed - a.missed)
      .map((row) => ({ ...row, percent: (row.missed / max) * 100 }));
  });

  protected readonly filtered = computed(() => !!(this.course() || this.book() || this.priority()));

  protected priorityItems(t: (key: string) => string): SegmentedItem[] {
    return [
      { value: ALL, label: t('all') },
      ...PRIORITIES.map((p) => ({ value: p, label: t('priorities.' + p) })),
    ];
  }

  protected setCourse(value: string): void {
    this.course.set(value);
    // The book must belong to the course.
    if (this.book() && !this.books().some((b) => b.id === this.book())) this.book.set(ALL);
  }

  protected setPriority(value: string): void {
    this.priority.set(value as Priority | typeof ALL);
  }

  protected clearFilters(): void {
    this.course.set(ALL);
    this.book.set(ALL);
    this.priority.set(ALL);
  }

  /** Weak chapters before any filter: the weak-points quiz covers all of them. */
  protected readonly weakCount = computed(() => this.weak.chapters().length);

  /** A quiz the AI writes from the student's weak points (`POST /quiz/generate/weak-points`). */
  protected quizWeakPoints(): void {
    // The quiz page shows the wait (and any error) while the AI writes the questions.
    void this.quiz.startWeakPoints().catch(() => undefined);
    void this.router.navigate([ROLE_HOME.student, 'quiz', 'take']);
  }

  /** Sets up a quiz on this chapter and opens its last step (review and start). */
  protected practice(item: WeakChapter): void {
    this.quiz.focusChapter(item.book.id, item.chapter.id);
    void this.router.navigate([ROLE_HOME.student, 'quiz'], { queryParams: { step: 4 } });
  }
}
