import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { Icon } from '@shared/components/icon/icon';

/** Message box: text, Attach PDF, current book chip, Send. Enter sends, Shift+Enter adds a line. */
@Component({
  selector: 'app-chat-composer',
  imports: [TranslocoDirective, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'student.chat'">
      <form class="box" (submit)="$event.preventDefault(); submit()">
        <label class="visually-hidden" for="chat-input">{{ t('message') }}</label>
        <textarea
          id="chat-input"
          class="input"
          rows="2"
          [placeholder]="t('placeholder')"
          [value]="text()"
          (input)="text.set($any($event.target).value)"
          (keydown.enter)="onEnter($any($event))"
        ></textarea>
        <div class="bar">
          <div class="bar__start">
            <button type="button" class="pill" (click)="file.click()">
              <app-icon name="paperclip" [size]="14" />
              {{ t('attachPdf') }}
            </button>
            <input
              #file
              class="visually-hidden"
              type="file"
              accept="application/pdf,.pdf"
              tabindex="-1"
              aria-hidden="true"
              (change)="onFile($any($event.target))"
            />
            <span class="pill pill--book">
              <app-icon name="book-open" [size]="14" />
              <span class="pill__text">{{ bookTitle() }}</span>
            </span>
          </div>
          @if (busy()) {
            <button type="button" class="send" [attr.aria-label]="t('stop')" (click)="stop.emit()">
              <span class="send__stop" aria-hidden="true"></span>
            </button>
          } @else {
            <button
              type="submit"
              class="send"
              [disabled]="!text().trim()"
              [attr.aria-label]="t('send')"
            >
              <app-icon class="flip-rtl" name="send" [size]="16" />
            </button>
          }
        </div>
      </form>
      <p class="note">{{ t('disclaimer') }}</p>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: block;
    }

    .box {
      padding: 10px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      background: var(--color-surface);
      box-shadow: var(--shadow-sm);
      transition: border-color var(--duration-fast) var(--ease-standard);

      &:focus-within {
        border-color: var(--color-primary-accent);
        box-shadow: 0 0 0 1px var(--color-primary-accent);
      }
    }

    .input {
      @include mx.type(sm);
      display: block;
      width: 100%;
      padding: 8px;
      border: 0;
      resize: none;
      background: transparent;
      color: var(--color-text-strong);
      outline: none;

      &::placeholder {
        color: var(--color-text-subtle);
      }
    }

    .bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 4px;
    }

    .bar__start {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .pill {
      @include mx.type(xs, medium);
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-pill);
      color: var(--color-text-secondary);

      app-icon {
        color: var(--color-text-muted);
      }
    }

    button.pill:hover {
      background: var(--color-surface-muted);
    }

    .pill--book {
      flex: 0 1 auto;
      min-width: 0;
      border-color: var(--color-primary-soft-border);
      background: var(--color-primary-wash);
      color: var(--color-primary-hover);

      app-icon {
        color: var(--color-primary);
      }
    }

    .pill__text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .send {
      display: grid;
      flex: none;
      place-items: center;
      width: 32px;
      height: 32px;
      border-radius: var(--radius-md);
      background: var(--color-primary);
      color: var(--color-text-inverse);
      transition: background-color var(--duration-fast) var(--ease-standard);

      &:hover:not(:disabled) {
        background: var(--color-primary-hover);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    .send__stop {
      width: 10px;
      height: 10px;
      border-radius: 2px;
      background: currentColor;
    }

    .note {
      margin-top: 8px;
      font-size: 11px;
      line-height: 16px;
      text-align: center;
      color: var(--color-text-subtle);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatComposer {
  readonly bookTitle = input.required<string>();
  /** While the assistant is answering, sending waits and Send becomes Stop. */
  readonly busy = input(false);

  readonly send = output<string>();
  readonly stop = output<void>();
  readonly attach = output<File>();

  protected readonly text = signal('');

  protected onEnter(event: KeyboardEvent): void {
    if (event.shiftKey || event.isComposing) return;
    event.preventDefault();
    this.submit();
  }

  protected submit(): void {
    const text = this.text().trim();
    if (!text || this.busy()) return;
    this.send.emit(text);
    this.text.set('');
  }

  protected onFile(input: HTMLInputElement): void {
    const file = input.files?.[0];
    if (file) this.attach.emit(file);
    input.value = '';
  }
}
