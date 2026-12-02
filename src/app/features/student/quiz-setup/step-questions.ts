import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { QUIZ_LIMITS, QuizService } from '@core/data/quiz.service';
import { Icon } from '@shared/components/icon/icon';
import { injectPlural } from '@shared/utils/plural';

const PRESETS = [5, 10, 15, 20];

/** Wizard step 4: how many questions (counter, presets and slider all drive one value). */
@Component({
  selector: 'app-step-questions',
  imports: [TranslocoDirective, Icon],
  templateUrl: './step-questions.html',
  styleUrl: './step-questions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepQuestions {
  protected readonly quiz = inject(QuizService);
  protected readonly plural = injectPlural();
  protected readonly limits = QUIZ_LIMITS;

  protected readonly count = this.quiz.questions;
  protected readonly max = this.quiz.maxQuestions;
  protected readonly chapters = computed(() => this.quiz.chapters().length);
  protected readonly presets = computed(() => PRESETS.filter((n) => n <= this.max()));
  /** Filled part of the slider track, in %. */
  protected readonly fill = computed(() => {
    const span = this.max() - QUIZ_LIMITS.min;
    return span ? ((this.count() - QUIZ_LIMITS.min) / span) * 100 : 100;
  });

  protected set(value: number): void {
    this.quiz.setQuestions(value);
  }
}
