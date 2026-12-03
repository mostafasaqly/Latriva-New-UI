import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { QuizService } from '@core/data/quiz.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ScoreRing } from '@shared/components/score-ring/score-ring';
import { Segmented, SegmentedItem } from '@shared/components/segmented/segmented';
import { injectPlural } from '@shared/utils/plural';
import { QuestionReview } from './question-review';

type Filter = 'all' | 'incorrect' | 'correct';

/** Results of the quiz just finished (Stitch: "Quiz Results"). */
@Component({
  selector: 'app-student-quiz-results',
  imports: [RouterLink, TranslocoDirective, Button, Icon, QuestionReview, ScoreRing, Segmented],
  providers: [provideTranslocoScope('student')],
  templateUrl: './quiz-results.html',
  styleUrl: './quiz-results.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuizResults {
  private readonly quiz = inject(QuizService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly breakdown = viewChild<ElementRef<HTMLElement>>('breakdown');

  protected readonly plural = injectPlural();
  protected readonly home = ROLE_HOME.student;
  protected readonly chatLink = `${ROLE_HOME.student}/chat`;

  /** The finished quiz, or null when there is nothing to show yet. */
  protected readonly session = computed(() => {
    const session = this.quiz.session();
    return session?.finishedAt ? session : null;
  });

  protected readonly rows = computed(() => {
    const session = this.session();
    if (!session) return [];
    return session.questions.map((question, i) => {
      const book = this.quiz.bookOf(question.bookId);
      return {
        question,
        number: i + 1,
        picked: session.answers[i],
        correct: session.answers[i] === question.correctIndex,
        book,
        chapter: book?.chapters.find((c) => c.id === question.chapterId),
      };
    });
  });

  protected readonly total = computed(() => this.rows().length);
  protected readonly correct = computed(() => this.rows().filter((r) => r.correct).length);
  protected readonly incorrect = computed(() => this.total() - this.correct());
  protected readonly accuracy = computed(() =>
    this.total() ? Math.round((this.correct() / this.total()) * 100) : 0,
  );
  protected readonly verdict = computed(() => {
    const score = this.accuracy();
    return score >= 90 ? 'excellent' : score >= 70 ? 'great' : score >= 50 ? 'good' : 'keepGoing';
  });

  /** "Biology + Physics" */
  protected readonly subjects = computed(() =>
    (this.session()?.bookIds ?? [])
      .map((id) => this.quiz.bookOf(id)?.subject)
      .filter(Boolean)
      .join(' + '),
  );

  /** Chapters of the wrong answers, once each (at most three). */
  protected readonly focus = computed(() => {
    const seen = new Set<string>();
    return this.rows()
      .filter((r) => !r.correct && r.book && r.chapter && !seen.has(r.chapter.id))
      .map((r) => (seen.add(r.chapter!.id), { book: r.book!, chapter: r.chapter! }))
      .slice(0, 3);
  });

  protected readonly filter = signal<Filter>('all');
  protected readonly visible = computed(() => {
    const filter = this.filter();
    return this.rows().filter((r) => filter === 'all' || r.correct === (filter === 'correct'));
  });

  /** Open rows; the first mistake starts open, as in Stitch. */
  protected readonly expanded = linkedSignal(
    () =>
      new Set(
        this.rows()
          .filter((r) => !r.correct)
          .slice(0, 1)
          .map((r) => r.question.id),
      ),
  );

  protected filterItems(t: (key: string, params?: object) => string): SegmentedItem[] {
    return [
      { value: 'all', label: t('filter.all', { count: this.total() }) },
      { value: 'incorrect', label: t('filter.incorrect', { count: this.incorrect() }) },
      { value: 'correct', label: t('filter.correct', { count: this.correct() }) },
    ];
  }

  protected setFilter(value: string): void {
    this.filter.set(value as Filter);
  }

  protected toggle(id: string): void {
    this.expanded.update((open) => {
      const next = new Set(open);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  /** Shows only the mistakes, all open, and brings the list into view. */
  protected reviewMistakes(): void {
    this.filter.set('incorrect');
    this.expanded.set(
      new Set(
        this.rows()
          .filter((r) => !r.correct)
          .map((r) => r.question.id),
      ),
    );
    afterNextRender(
      () => {
        const el = this.breakdown()?.nativeElement;
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  protected tryAgain(): void {
    void this.quiz.retry().catch(() => undefined);
    void this.router.navigateByUrl(`${ROLE_HOME.student}/quiz/take`);
  }
}
