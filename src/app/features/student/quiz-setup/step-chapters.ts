import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { QuizService } from '@core/data/quiz.service';
import { Button } from '@shared/components/button/button';
import { injectPlural } from '@shared/utils/plural';

/** Wizard step 2: pick chapters of the chosen books, grouped by book. Weak chapters are flagged. */
@Component({
  selector: 'app-step-chapters',
  imports: [TranslocoDirective, Button],
  template: `
    <ng-container *transloco="let t; prefix: 'student.quizSetup'">
      <div class="toolbar">
        <button appButton variant="outline" size="sm" type="button" (click)="selectAll()">
          {{ t('chapters.selectAll') }}
        </button>
        @if (weakIds().length) {
          <button appButton variant="warning" size="sm" type="button" (click)="selectWeak()">
            {{ t('chapters.selectWeak') }}
          </button>
        }
        <button type="button" class="toolbar__clear" (click)="quiz.setChapters([])">
          {{ t('chapters.clear') }}
        </button>
        <p class="toolbar__count" aria-live="polite">
          {{ t('chapterCount.' + plural(count()), { count: count() }) }}
        </p>
      </div>

      @for (book of quiz.books(); track book.id) {
        <fieldset class="group">
          <legend class="group__title">{{ book.title }}</legend>
          @if (!book.chapters.length) {
            <p class="group__whole">{{ t('chapters.wholeBook') }}</p>
          }
          <div class="grid">
            @for (chapter of book.chapters; track chapter.id) {
              @let selected = selectedIds().has(chapter.id);
              <label class="option-card chapter" [class.is-selected]="selected">
                <span class="chapter__num">{{ chapter.number }}</span>
                <span class="chapter__name">{{ chapter.title }}</span>
                @if (chapter.weak) {
                  <span class="chip chapter__weak">{{ t('chapters.weak') }}</span>
                }
                <input
                  type="checkbox"
                  class="checkbox"
                  [checked]="selected"
                  (change)="quiz.toggleChapter(chapter.id)"
                />
              </label>
            }
          </div>
        </fieldset>
      }
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-direction: column;
      gap: 24px;
      container-type: inline-size;
    }

    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--color-border-subtle);
    }

    .toolbar__clear {
      @include mx.type(xs, semibold);
      padding: 9px 8px;
      color: var(--color-primary);

      &:hover {
        color: var(--color-primary-hover);
        text-decoration: underline;
      }
    }

    .toolbar__count {
      @include mx.type(xs, medium);
      margin-inline-start: auto;
      color: var(--color-text-muted);
    }

    .group {
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;
    }

    .group__title {
      @include mx.type(sm, bold);
      margin-bottom: 12px;
      padding: 0;
      color: var(--color-text);
    }

    .group__whole {
      @include mx.type(sm);
      color: var(--color-text-muted);
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;

      @container (width < 520px) {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    .chapter {
      align-items: center;
      gap: 12px;
      padding: 13px 14px;
      border-radius: var(--radius-md);
    }

    .chapter__num {
      @include mx.type(xs, semibold);
      display: grid;
      flex: none;
      place-items: center;
      width: 24px;
      height: 24px;
      border-radius: var(--radius-sm);
      background: var(--color-surface-sunken);
      color: var(--color-text-secondary);

      .is-selected & {
        background: var(--color-primary);
        color: var(--color-text-inverse);
      }
    }

    .chapter__name {
      @include mx.type(sm, medium);
      flex: 1;
      min-width: 0;
      color: var(--color-text-strong);

      .is-selected & {
        font-weight: var(--weight-semibold);
        color: var(--color-text);
      }
    }

    .chapter__weak {
      padding: 2px 8px;
      background: var(--color-highlight-soft);
      color: var(--color-highlight-text);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepChapters {
  protected readonly quiz = inject(QuizService);
  protected readonly plural = injectPlural();

  protected readonly selectedIds = computed(() => new Set(this.quiz.draft().chapterIds));
  protected readonly count = computed(() => this.quiz.chapters().length);
  private readonly allIds = computed(() =>
    this.quiz.books().flatMap((book) => book.chapters.map((ch) => ch.id)),
  );
  protected readonly weakIds = computed(() =>
    this.quiz.books().flatMap((book) => book.chapters.filter((ch) => ch.weak).map((ch) => ch.id)),
  );

  protected selectAll(): void {
    this.quiz.setChapters(this.allIds());
  }

  /** Adds the weak chapters to the current choice. */
  protected selectWeak(): void {
    const ids = new Set([...this.quiz.draft().chapterIds, ...this.weakIds()]);
    this.quiz.setChapters([...ids]);
  }
}
