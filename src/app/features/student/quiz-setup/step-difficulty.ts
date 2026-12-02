import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { DIFFICULTIES, Difficulty } from '@core/data/quiz.models';
import { QuizService } from '@core/data/quiz.service';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { Tone } from '@shared/utils/tone';

/** Icon and colour of each level, shared with the quiz summary. */
export const LEVEL_LOOK: Readonly<Record<Difficulty, { icon: IconName; tone: Tone }>> = {
  easy: { icon: 'level-easy', tone: 'success' },
  medium: { icon: 'level-medium', tone: 'warning' },
  hard: { icon: 'level-hard', tone: 'primary' },
};

/** Wizard step 3: one difficulty level. */
@Component({
  selector: 'app-step-difficulty',
  imports: [TranslocoDirective, Icon],
  template: `
    <fieldset class="grid" *transloco="let t; prefix: 'student.quizSetup'">
      <legend class="visually-hidden">{{ t('difficulty.title') }}</legend>
      @for (level of levels; track level) {
        @let selected = quiz.draft().difficulty === level;
        <label class="option-card level" [class.is-selected]="selected">
          <input
            type="radio"
            name="difficulty"
            class="visually-hidden"
            [checked]="selected"
            (change)="quiz.setDifficulty(level)"
          />
          <span class="icon-tile level__tile" [class]="'tone-' + look[level].tone">
            <app-icon [name]="look[level].icon" [filled]="true" [size]="24" />
          </span>
          <span class="level__title">{{ t('levels.' + level) }}</span>
          <span class="level__text">{{ t('difficulty.' + level) }}</span>
        </label>
      }
    </fieldset>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: block;
      container-type: inline-size;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;

      @container (width < 560px) {
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    }

    .level {
      flex-direction: column;
      align-items: flex-start;
      padding: 16px;
    }

    .level__tile {
      width: 44px;
      height: 44px;
      margin-bottom: 20px;

      @container (width < 560px) {
        margin-bottom: 12px;
      }
    }

    .level__title {
      @include mx.type(base, bold);
      margin-bottom: 6px;
      color: var(--color-text);
    }

    .level__text {
      @include mx.type(xs);
      line-height: 1.6;
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepDifficulty {
  protected readonly quiz = inject(QuizService);
  protected readonly levels = DIFFICULTIES;
  protected readonly look = LEVEL_LOOK;
}
