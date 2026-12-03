import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { map } from 'rxjs';
import { ROLE_HOME } from '@core/auth/role';
import { QuizService } from '@core/data/quiz.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Stepper } from '@shared/components/stepper/stepper';
import { QuizSummary } from './quiz-summary';
import { StepBooks } from './step-books';
import { StepChapters } from './step-chapters';
import { StepDifficulty } from './step-difficulty';
import { StepQuestions } from './step-questions';

const STEPS = ['books', 'chapters', 'difficulty', 'questions'] as const;

/**
 * "Start Quiz" wizard (Stitch: "Quiz Setup Step 1–4"). The step is the `step` query parameter
 * (1–4), so the browser Back button walks through the steps; a step whose earlier choices are
 * missing falls back to the first unfinished one.
 */
@Component({
  selector: 'app-student-quiz-setup',
  imports: [
    TranslocoDirective,
    Button,
    Icon,
    Stepper,
    QuizSummary,
    StepBooks,
    StepChapters,
    StepDifficulty,
    StepQuestions,
  ],
  providers: [provideTranslocoScope('student')],
  templateUrl: './quiz-setup.html',
  styleUrl: './quiz-setup.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuizSetup {
  private readonly quiz = inject(QuizService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly title = viewChild<ElementRef<HTMLElement>>('stepTitle');

  protected readonly steps = STEPS;

  private readonly requested = toSignal(
    this.route.queryParamMap.pipe(map((params) => Number(params.get('step')) || 1)),
    { initialValue: 1 },
  );

  /** Furthest step the current choices allow (0-based). */
  private readonly reachable = computed(() =>
    !this.quiz.books().length ? 0 : !this.quiz.ready() ? 1 : STEPS.length - 1,
  );

  /** Current step, 0-based. */
  protected readonly step = computed(() =>
    Math.min(Math.max(this.requested() - 1, 0), this.reachable()),
  );
  protected readonly key = computed(() => STEPS[this.step()]);
  protected readonly isLast = computed(() => this.step() === STEPS.length - 1);
  protected readonly canNext = computed(() => this.reachable() > this.step());

  protected go(index: number): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: { step: index + 1 } });
    // Move focus to the new step's title so keyboard and screen-reader users follow along.
    afterNextRender(() => this.title()?.nativeElement.focus(), { injector: this.injector });
  }

  protected back(): void {
    if (this.step() === 0) void this.router.navigateByUrl(ROLE_HOME.student);
    else this.go(this.step() - 1);
  }

  protected start(): void {
    if (!this.quiz.ready()) return;
    // Always a fresh quiz from the current choices (an unfinished one is replaced).
    // The quiz page shows the wait (and any error) while the AI writes the questions.
    void this.quiz.start().catch(() => undefined);
    void this.router.navigate(['take'], { relativeTo: this.route });
  }
}
