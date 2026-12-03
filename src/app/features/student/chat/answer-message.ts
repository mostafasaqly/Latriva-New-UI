import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { AssistantAnswer } from '@core/data/chat.models';
import { bookTitle as toBookTitle } from '@core/data/library.service';
import { Icon } from '@shared/components/icon/icon';
import { SourceChip } from './source-chip';

/** AI answer: text card, numbered steps, sources, and Copy / Helpful / Make a quiz. */
@Component({
  selector: 'app-answer-message',
  imports: [RouterLink, TranslocoDirective, Icon, SourceChip],
  template: `
    <ng-container *transloco="let t; prefix: 'student.chat'">
      <div class="bubble" dir="auto">
        <p>{{ message().intro }}</p>
        @if (message().steps?.length) {
          <ol class="steps">
            @for (step of message().steps; track $index) {
              <li class="step">
                <span class="step__n">{{ $index + 1 }}</span>
                <p>
                  <strong>{{ step.title }}</strong> — {{ step.text }}
                </p>
              </li>
            }
          </ol>
        }
        @if (message().outro) {
          <p>{{ message().outro }}</p>
        }
      </div>

      @if (message().sources.length) {
        <div class="sources">
          <span class="sources__label">{{ t('sources') }}</span>
          <div class="sources__list">
            @for (source of message().sources; track $index) {
              <app-source-chip [source]="source" [bookTitle]="titleOf(source.bookId)" />
            }
          </div>
        </div>
      }

      <div class="tools">
        <button type="button" class="tool" (click)="copy()">
          <app-icon [name]="copied() ? 'check' : 'copy'" [size]="14" />
          {{ copied() ? t('copied') : t('copy') }}
        </button>
        <button
          type="button"
          class="tool"
          [attr.aria-pressed]="helpful()"
          (click)="helpful.set(!helpful())"
        >
          <app-icon name="thumbs-up" [size]="14" />
          {{ t('helpful') }}
        </button>
        <a class="tool tool--primary" [routerLink]="quizLink()">
          <app-icon name="play-solid" [filled]="true" [size]="14" />
          {{ t('makeQuiz') }}
        </a>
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
      gap: 14px;
      padding: 20px;
      border: 1px solid var(--color-border-translucent);
      border-radius: var(--radius-lg);
      background: var(--color-surface);
      line-height: 1.625;
      color: var(--color-text-body);
      white-space: pre-line;
      overflow-wrap: anywhere;

      @include bp.down(md) {
        @include mx.type(xs);
        line-height: 1.625;
      }
    }

    .steps {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .step {
      display: flex;
      align-items: flex-start;
      gap: 10px;

      strong {
        font-weight: var(--weight-semibold);
        color: var(--color-text);
      }
    }

    .step__n {
      display: grid;
      flex: none;
      place-items: center;
      width: 20px;
      height: 20px;
      margin-top: 2px;
      border-radius: var(--radius-pill);
      background: var(--color-primary-soft);
      font-size: 11px;
      line-height: 1;
      font-weight: var(--weight-semibold);
      color: var(--color-primary);
    }

    .sources {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-inline-start: 2px;
    }

    .sources__label {
      font-size: 10px;
      line-height: 14px;
      font-weight: var(--weight-bold);
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--color-text-subtle);
    }

    .sources__list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .tools {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding-top: 4px;
    }

    .tool {
      @include mx.type(xs);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-input);
      color: var(--color-text-secondary);
      transition: background-color var(--duration-fast) var(--ease-standard);

      &:hover {
        background: var(--color-surface-muted);
        color: var(--color-text);
      }

      &[aria-pressed='true'] {
        border-color: var(--color-success-soft-border);
        background: var(--color-success-soft);
        color: var(--color-success-text);
      }
    }

    .tool--primary {
      border-color: var(--color-primary-soft-border);
      background: var(--color-primary-wash);
      font-weight: var(--weight-medium);
      color: var(--color-primary);

      &:hover {
        background: var(--color-primary-soft);
        color: var(--color-primary);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnswerMessage {
  readonly message = input.required<AssistantAnswer>();
  readonly bookTitle = input.required<string>();

  /** Each source can come from another book than the chat's. */
  protected titleOf(bookId: string): string {
    return bookId ? toBookTitle(bookId) : this.bookTitle();
  }
  readonly quizLink = input.required<string>();

  protected readonly helpful = signal(false);
  protected readonly copied = signal(false);

  private readonly plainText = computed(() => {
    const m = this.message();
    const steps = (m.steps ?? []).map((s, i) => `${i + 1}. ${s.title} — ${s.text}`);
    return [m.intro, ...steps, m.outro ?? ''].filter(Boolean).join('\n');
  });

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.plainText());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    } catch {
      // Clipboard blocked (permissions/insecure context): nothing else to do.
    }
  }
}
