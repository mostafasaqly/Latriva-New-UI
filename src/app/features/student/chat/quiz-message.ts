import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { AssistantQuiz } from '@core/data/chat.models';
import { Icon } from '@shared/components/icon/icon';
import { SourceChip } from './source-chip';

const LETTERS = 'ABCDEFGHIJ';

/** Multiple-choice question asked by the AI inside the chat. One try; then it shows the right answer. */
@Component({
  selector: 'app-quiz-message',
  imports: [TranslocoDirective, Icon, SourceChip],
  template: `
    <ng-container *transloco="let t; prefix: 'student.chat'">
      <div class="bubble" dir="auto">
        <p class="intro">{{ message().intro }}</p>
        <h3 class="question" [id]="message().id + '-q'">{{ message().question }}</h3>
        <div class="options" role="radiogroup" [attr.aria-labelledby]="message().id + '-q'">
          @for (option of message().options; track $index) {
            @let state = stateOf($index);
            <button
              type="button"
              role="radio"
              class="option"
              [class]="state ? 'option is-' + state : 'option'"
              [attr.aria-checked]="picked() === $index"
              [disabled]="picked() !== undefined"
              (click)="pick.emit($index)"
            >
              <span>{{ letters[$index] }}. {{ option }}</span>
              @if (state === 'right') {
                <app-icon name="check" [size]="16" />
              } @else if (state === 'wrong') {
                <app-icon name="close" [size]="16" />
              }
            </button>
          }
        </div>
        @if (picked() !== undefined) {
          <p class="feedback" [class.is-right]="picked() === message().correctIndex" role="status">
            {{ picked() === message().correctIndex ? t('quizRight') : t('quizWrong') }}
          </p>
        }
      </div>
      <div class="source">
        <app-source-chip [source]="message().source" [bookTitle]="bookTitle()" />
      </div>
    </ng-container>
  `,
  styles: `
    @use 'breakpoints' as bp;
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-width: 0;
    }

    .bubble {
      @include mx.type(sm);
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 20px;
      border: 1px solid var(--color-border-translucent);
      border-radius: var(--radius-lg);
      background: var(--color-surface);
      color: var(--color-text-strong);

      @include bp.down(md) {
        @include mx.type(xs);
      }
    }

    .intro {
      color: var(--color-text-body);
    }

    .question {
      @include mx.type(base, bold);
      letter-spacing: -0.025em;
      color: var(--color-text);

      @include bp.down(md) {
        @include mx.type(sm, bold);
      }
    }

    .options {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-top: 4px;
    }

    .option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      width: 100%;
      padding: 10px 16px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      text-align: start;
      color: var(--color-text-body);
      transition:
        border-color var(--duration-fast) var(--ease-standard),
        background-color var(--duration-fast) var(--ease-standard);

      &:not(:disabled):hover {
        border-color: var(--color-primary-accent);
        background: var(--color-surface-muted);
      }

      &:disabled {
        cursor: default;
      }

      &.is-right {
        border-color: var(--color-success);
        background: var(--color-success-soft);
        color: var(--color-success-ink);
      }

      &.is-wrong {
        border-color: var(--color-danger);
        background: var(--color-danger-soft);
        color: var(--color-danger-text);
      }
    }

    .feedback {
      @include mx.type(xs, semibold);
      color: var(--color-danger-text);

      &.is-right {
        color: var(--color-success-text);
      }
    }

    .source {
      padding-inline-start: 2px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuizMessage {
  readonly message = input.required<AssistantQuiz>();
  readonly bookTitle = input.required<string>();
  /** Option the student picked, if any. */
  readonly picked = input<number>();
  readonly pick = output<number>();

  protected readonly letters = LETTERS;

  protected stateOf(index: number): 'right' | 'wrong' | null {
    const picked = this.picked();
    if (picked === undefined) return null;
    if (index === this.message().correctIndex) return 'right';
    return index === picked ? 'wrong' : null;
  }
}
