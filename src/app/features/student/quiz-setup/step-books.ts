import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { QuizService } from '@core/data/quiz.service';
import { LibraryBook } from '@core/data/quiz.models';
import { Icon } from '@shared/components/icon/icon';
import { injectPlural } from '@shared/utils/plural';

/** Lower case, no underscores or extra spaces: "Dr_Hani GIT" -> "dr hani git". */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[_\s]+/g, ' ')
    .trim();
}

/** Books whose title or name contains every word of the query, in library order. */
export function matchBooks(books: readonly LibraryBook[], query: string): LibraryBook[] {
  const words = normalize(query).split(' ').filter(Boolean);
  if (!words.length) return [...books];
  return books.filter((book) => {
    const text = normalize(`${book.title} ${book.id}`);
    return words.every((word) => text.includes(word));
  });
}

/**
 * Wizard step 1: pick one or more books. Built for a long library: a search box, the picked
 * books as removable chips, and a compact list that scrolls on its own.
 */
@Component({
  selector: 'app-step-books',
  imports: [TranslocoDirective, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'student.quizSetup'">
      @if (quiz.libraryState() === 'loading') {
        <p class="state" role="status">{{ t('books.loading') }}</p>
      } @else if (quiz.libraryState() === 'error') {
        <p class="state" role="alert">
          {{ t('books.error') }}
          <button type="button" class="link" (click)="quiz.reloadLibrary()">
            {{ t('books.retry') }}
          </button>
        </p>
      } @else {
        <label class="search">
          <span class="visually-hidden">{{ t('books.search') }}</span>
          <app-icon class="search__icon" name="search" [size]="16" />
          <input
            class="input search__input"
            type="search"
            [placeholder]="t('books.search')"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
          />
        </label>

        @if (quiz.books().length) {
          <ul class="chips" [attr.aria-label]="t('books.selected')">
            @for (book of quiz.books(); track book.id) {
              <li>
                <button
                  type="button"
                  class="chip"
                  [attr.aria-label]="t('books.remove', { title: book.title })"
                  (click)="quiz.toggleBook(book.id)"
                >
                  <bdi class="chip__text">{{ book.title }}</bdi>
                  <app-icon name="close" [size]="12" [strokeWidth]="2.5" />
                </button>
              </li>
            }
          </ul>
        }

        <p class="meta" aria-live="polite">
          @if (query().trim()) {
            {{ t('books.matches.' + plural(total()), { shown: shown().length, count: total() }) }}
          } @else {
            {{ t('books.count.' + plural(total()), { count: total() }) }}
          }
        </p>

        <fieldset class="list">
          <legend class="visually-hidden">{{ t('books.title') }}</legend>
          @for (book of shown(); track book.id) {
            @let selected = selectedIds().has(book.id);
            <label class="row" [class.is-selected]="selected">
              <input
                type="checkbox"
                class="visually-hidden"
                [checked]="selected"
                (change)="quiz.toggleBook(book.id)"
              />
              <span class="row__check" aria-hidden="true">
                @if (selected) {
                  <app-icon name="check" [size]="12" [strokeWidth]="3" />
                }
              </span>
              <span class="row__title" [title]="book.title">{{ book.title }}</span>
              @if (book.chapters.length) {
                <span class="row__meta">
                  {{
                    t('chapterCount.' + plural(book.chapters.length), {
                      count: book.chapters.length,
                    })
                  }}
                </span>
              }
            </label>
          } @empty {
            <p class="state">{{ t('books.noMatch', { query: query().trim() }) }}</p>
          }
        </fieldset>
      }
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      container-type: inline-size;
    }

    .state {
      @include mx.type(sm);
      padding: 12px;
      color: var(--color-text-muted);
    }

    .search {
      position: relative;
      display: block;
    }

    .search__icon {
      position: absolute;
      top: 50%;
      inset-inline-start: 14px;
      color: var(--color-text-subtle);
      transform: translateY(-50%);
    }

    .search__input {
      padding-inline-start: 40px;
    }

    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .chip {
      @include mx.type(xs, medium);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      max-width: 100%;
      padding: 6px 10px 6px 12px;
      border: 1px solid var(--color-primary-soft-border);
      border-radius: var(--radius-pill);
      background: var(--color-primary-wash);
      color: var(--color-primary-hover);

      &:hover {
        border-color: var(--color-primary);
      }
    }

    .chip__text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .meta {
      @include mx.type(xs);
      color: var(--color-text-muted);
    }

    // Scrolls on its own so the wizard buttons stay in reach.
    .list {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 2px;
      max-height: min(28rem, 55vh);
      margin: 0;
      padding: 6px;
      overflow-y: auto;
      overscroll-behavior: contain;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      min-width: 0;

      @container (width >= 640px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        column-gap: 8px;
      }
    }

    .row {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      cursor: pointer;

      &:hover {
        background: var(--color-surface-muted);
      }

      &.is-selected {
        background: var(--color-primary-wash);
      }

      &:has(input:focus-visible) {
        outline: 2px solid var(--color-primary-accent);
        outline-offset: -2px;
      }
    }

    .row__check {
      display: grid;
      flex: none;
      place-items: center;
      width: 18px;
      height: 18px;
      border: 2px solid var(--color-border-strong);
      border-radius: 5px;
      color: var(--color-text-inverse);

      .is-selected & {
        border-color: var(--color-primary);
        background: var(--color-primary);
      }
    }

    .row__title {
      @include mx.type(sm, medium);
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--color-text);
    }

    .row__meta {
      @include mx.type(xs);
      flex: none;
      color: var(--color-text-subtle);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepBooks {
  protected readonly quiz = inject(QuizService);
  protected readonly plural = injectPlural();
  protected readonly query = signal('');
  protected readonly selectedIds = computed(() => new Set(this.quiz.draft().bookIds));
  protected readonly total = computed(() => this.quiz.library().length);
  protected readonly shown = computed(() => matchBooks(this.quiz.library(), this.query()));
}
