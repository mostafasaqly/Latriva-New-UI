import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { QuizService } from '@core/data/quiz.service';
import { Button } from '@shared/components/button/button';
import { ConfirmDialog } from '@shared/components/confirm-dialog/confirm-dialog';
import { Icon } from '@shared/components/icon/icon';
import { FocusTopbar } from '@shared/components/focus-topbar/focus-topbar';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { injectPlural } from '@shared/utils/plural';
import { AnswerOption } from './answer-option';

const LETTERS = 'ABCDEFGH';

/**
 * Taking a quiz (Stitch: "Take Quiz"). Full screen, one question at a time. The quiz comes from
 * the setup wizard; opened directly, it starts one from the current choices.
 */
@Component({
  selector: 'app-student-take-quiz',
  imports: [
    TranslocoDirective,
    AnswerOption,
    Button,
    ConfirmDialog,
    Icon,
    FocusTopbar,
    ProgressBar,
  ],
  providers: [provideTranslocoScope('student')],
  templateUrl: './take-quiz.html',
  styleUrl: './take-quiz.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TakeQuiz {
  protected readonly quiz = inject(QuizService);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  private readonly injector = inject(Injector);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('questionTitle');

  protected readonly plural = injectPlural();
  protected readonly letters = LETTERS;
  protected readonly exitOpen = signal(false);
  protected readonly finishOpen = signal(false);
  /** The answers could not be marked: the student can send them again. */
  protected readonly finishError = signal(false);

  /** A quiz to answer is on screen (not while it is being written, or after a failure). */
  protected readonly hasSession = computed(() => {
    const session = this.quiz.session();
    return !!session && !session.finishedAt;
  });
  protected readonly checking = computed(() => this.quiz.status() === 'finishing');

  protected readonly session = computed(() => this.quiz.session()!);
  protected readonly index = computed(() => this.session().current);
  protected readonly total = computed(() => this.session().questions.length);
  protected readonly question = computed(() => this.session().questions[this.index()]);
  protected readonly picked = computed(() => this.session().answers[this.index()]);
  protected readonly answered = computed(
    () => this.session().answers.filter((a) => a !== null).length,
  );
  protected readonly unanswered = computed(() => this.total() - this.answered());
  protected readonly isLast = computed(() => this.index() === this.total() - 1);
  protected readonly percent = computed(() =>
    Math.round(((this.index() + 1) / this.total()) * 100),
  );

  /** "Biology + Physics" */
  protected readonly subjects = computed(() =>
    this.session()
      .bookIds.map((id) => this.quiz.bookOf(id)?.subject)
      .filter(Boolean)
      .join(' + '),
  );
  protected readonly book = computed(() => this.quiz.bookOf(this.question().bookId));
  protected readonly chapter = computed(() =>
    this.book()?.chapters.find((c) => c.id === this.question().chapterId),
  );

  /** Writes the quiz again after a failure. */
  protected restart(): void {
    void this.quiz.restart().catch(() => undefined);
  }

  constructor() {
    this.quiz.ensureSession();
  }

  protected pick(option: number): void {
    this.quiz.answer(option);
  }

  protected go(index: number): void {
    if (index === this.index()) return;
    this.quiz.goTo(index);
    // Keyboard and screen-reader users land on the new question.
    afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector });
  }

  protected next(): void {
    if (!this.isLast()) this.go(this.index() + 1);
    else if (this.unanswered()) this.finishOpen.set(true);
    else this.submit();
  }

  protected exit(): void {
    if (this.answered()) this.exitOpen.set(true);
    else this.leave();
  }

  protected leave(): void {
    this.quiz.discard();
    void this.router.navigateByUrl(`${ROLE_HOME.student}/quiz`);
  }

  protected async submit(): Promise<void> {
    if (this.checking()) return;
    this.finishError.set(false);
    try {
      await this.quiz.finish();
      void this.router.navigateByUrl(`${ROLE_HOME.student}/quiz/results`);
    } catch {
      this.finishError.set(true);
    }
  }

  /** Accessible name of a question bubble: "Question 4, answered". */
  protected bubbleLabel(i: number): string {
    const key = this.session().answers[i] !== null ? 'bubbleAnswered' : 'bubble';
    return this.transloco.translate(`student.quizTake.${key}`, { n: i + 1 });
  }
}
