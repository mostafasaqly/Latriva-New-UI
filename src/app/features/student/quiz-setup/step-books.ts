import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { QuizService } from '@core/data/quiz.service';
import { Icon } from '@shared/components/icon/icon';
import { injectPlural } from '@shared/utils/plural';
import { Tone } from '@shared/utils/tone';

/** Cover colour of each book tile, in library order (Stitch: emerald, indigo, amber, slate). */
const BOOK_TONES: readonly Tone[] = ['success', 'primary', 'warning', 'neutral'];

/** Wizard step 1: pick one or more books. */
@Component({
  selector: 'app-step-books',
  imports: [TranslocoDirective, Icon],
  template: `
    <fieldset class="grid" *transloco="let t; prefix: 'student.quizSetup'">
      <legend class="visually-hidden">{{ t('books.title') }}</legend>
      @if (quiz.libraryState() === 'loading') {
        <p class="state" role="status">{{ t('books.loading') }}</p>
      } @else if (quiz.libraryState() === 'error') {
        <p class="state" role="alert">
          {{ t('books.error') }}
          <button type="button" class="link" (click)="quiz.reloadLibrary()">
            {{ t('books.retry') }}
          </button>
        </p>
      }
      @for (book of quiz.library(); track book.id; let i = $index) {
        @let selected = selectedIds().has(book.id);
        <label class="option-card book" [class.is-selected]="selected">
          <input
            type="checkbox"
            class="visually-hidden"
            [checked]="selected"
            (change)="quiz.toggleBook(book.id)"
          />
          <span class="icon-tile book__tile" [class]="'tone-' + tones[i % tones.length]">
            <app-icon name="book-open" [size]="22" />
          </span>
          <span class="book__text">
            <span class="book__title">{{ book.title }}</span>
            @if (book.chapters.length) {
              <span class="book__meta">
                {{
                  t('chapterCount.' + plural(book.chapters.length), { count: book.chapters.length })
                }}
              </span>
            }
          </span>
          <span class="book__check" aria-hidden="true">
            @if (selected) {
              <app-icon name="check" [size]="12" [strokeWidth]="3" />
            }
          </span>
        </label>
      }
    </fieldset>
  `,
  styles: `
    @use 'mixins' as mx;

    .state {
      @include mx.type(sm);
      grid-column: 1 / -1;
      color: var(--color-text-muted);
    }

    :host {
      display: block;
      container-type: inline-size;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin: 0;
      padding: 0;
      border: 0;
      min-width: 0;

      @container (width < 520px) {
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    }

    .book {
      align-items: center;
      gap: 16px;
      padding: 16px;
    }

    .book__tile {
      width: 44px;
      height: 44px;
    }

    .book__text {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .book__title {
      @include mx.type(sm, bold);
      color: var(--color-text);
    }

    .book__meta {
      @include mx.type(xs);
      color: var(--color-text-subtle);
    }

    .book__check {
      display: grid;
      flex: none;
      place-items: center;
      width: 20px;
      height: 20px;
      border: 2px solid var(--color-border-strong);
      border-radius: 50%;
      color: var(--color-text-inverse);

      .is-selected & {
        border-color: var(--color-primary);
        background: var(--color-primary);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepBooks {
  protected readonly quiz = inject(QuizService);
  protected readonly plural = injectPlural();
  protected readonly tones = BOOK_TONES;
  protected readonly selectedIds = computed(() => new Set(this.quiz.draft().bookIds));
}
