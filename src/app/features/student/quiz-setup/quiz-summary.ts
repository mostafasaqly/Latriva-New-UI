import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { QuizService } from '@core/data/quiz.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { injectPlural } from '@shared/utils/plural';
import { LEVEL_LOOK } from './step-difficulty';

/** Side card of the quiz wizard: what has been chosen so far, and the Start Quiz button. */
@Component({
  selector: 'app-quiz-summary',
  imports: [TranslocoDirective, Button, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'student.quizSetup'">
      <h2 class="card__title">{{ t('summary.title') }}</h2>
      <ul class="rows">
        <li class="row">
          <span class="icon-tile tone-primary"><app-icon name="book-open" [size]="18" /></span>
          <div>
            <p class="row__label">{{ t('summary.books') }}</p>
            <p class="row__value">{{ bookNames() || t('summary.none') }}</p>
          </div>
        </li>
        <li class="row">
          <span class="icon-tile tone-success"><app-icon name="list" [size]="18" /></span>
          <div>
            <p class="row__label">{{ t('summary.chapters') }}</p>
            <p class="row__value">
              {{ t('chapterCount.' + plural(chapterCount()), { count: chapterCount() }) }}
            </p>
            @if (chapterNames()) {
              <p class="row__detail">{{ chapterNames() }}</p>
            }
          </div>
        </li>
        <li class="row">
          <span class="icon-tile tone-warning">
            <app-icon [name]="levelIcon()" [filled]="true" [size]="18" />
          </span>
          <div>
            <p class="row__label">{{ t('summary.difficulty') }}</p>
            <p class="row__value">{{ t('levels.' + quiz.draft().difficulty) }}</p>
          </div>
        </li>
        <li class="row">
          <span class="icon-tile tone-primary"><app-icon name="help-circle" [size]="18" /></span>
          <div>
            <p class="row__label">{{ t('summary.questions') }}</p>
            <p class="row__value">
              {{ quiz.ready() ? quiz.questions() + ' / ' + quiz.maxQuestions() : '—' }}
            </p>
          </div>
        </li>
        <li class="row">
          <span class="icon-tile tone-neutral"><app-icon name="clock" [size]="18" /></span>
          <div>
            <p class="row__label">{{ t('summary.time') }}</p>
            <p class="row__value">
              {{ quiz.ready() ? t('summary.minutes', { count: quiz.minutes() }) : '—' }}
            </p>
          </div>
        </li>
      </ul>
      <button
        appButton
        size="xl"
        type="button"
        [block]="true"
        [disabled]="!quiz.ready()"
        (click)="start.emit()"
      >
        <app-icon name="play-solid" [filled]="true" [size]="16" />
        {{ t('start') }}
      </button>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-direction: column;
      gap: 24px;
      padding: 24px;
    }

    .rows {
      display: flex;
      flex-direction: column;
      gap: 18px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .row {
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }

    .row__label {
      @include mx.type(xs, medium);
      color: var(--color-text-subtle);
    }

    .row__value {
      @include mx.type(sm, semibold);
      margin-top: 2px;
      color: var(--color-text);
    }

    .row__detail {
      @include mx.type(xs);
      margin-top: 2px;
      color: var(--color-text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuizSummary {
  protected readonly quiz = inject(QuizService);
  protected readonly plural = injectPlural();
  readonly start = output<void>();

  protected readonly bookNames = computed(() =>
    this.quiz
      .books()
      .map((b) => b.title)
      .join(', '),
  );
  protected readonly chapterCount = computed(() => this.quiz.chapters().length);
  protected readonly chapterNames = computed(() =>
    this.quiz
      .chapters()
      .map((c) => c.title)
      .join(', '),
  );
  protected readonly levelIcon = computed(() => LEVEL_LOOK[this.quiz.draft().difficulty].icon);
}
