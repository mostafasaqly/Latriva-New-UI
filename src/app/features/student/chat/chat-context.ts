import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { Book } from '@core/data/chat.models';
import { Icon } from '@shared/components/icon/icon';

/** Header controls of the chat: which book answers come from, and whether general knowledge may be added. */
@Component({
  selector: 'app-chat-context',
  imports: [TranslocoDirective, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'student.chat'">
      <label class="context__book">
        <app-icon name="book-open" [size]="14" />
        <span class="context__label">{{ t('book') }}</span>
        <span class="select">
          <select (change)="bookChange.emit($any($event.target).value)">
            @for (book of books(); track book.id) {
              <option [value]="book.id" [selected]="book.id === bookId()">{{ book.title }}</option>
            }
          </select>
          <app-icon class="select__chevron" name="chevron-down" [size]="12" />
        </span>
      </label>

      <label class="context__gk">
        <input
          class="checkbox"
          type="checkbox"
          [checked]="generalKnowledge()"
          (change)="generalKnowledgeChange.emit($any($event.target).checked)"
        />
        <span class="context__label">{{ t('generalKnowledge') }}</span>
        <span class="context__hint">
          {{ generalKnowledge() ? t('generalKnowledgeOn') : t('generalKnowledgeOff') }}
        </span>
      </label>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      @include mx.type(xs);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 20px;
      padding-top: 4px;
      color: var(--color-text-secondary);
    }

    .context__book,
    .context__gk {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;

      > app-icon {
        color: var(--color-text-muted);
      }
    }

    .context__gk {
      flex-wrap: wrap;
      cursor: pointer;

      .checkbox {
        width: 14px;
        height: 14px;
      }
    }

    .context__label {
      font-weight: var(--weight-medium);
      color: var(--color-text-body);
    }

    .context__hint {
      color: var(--color-text-subtle);
    }

    .select {
      position: relative;
      display: inline-flex;

      select {
        @include mx.type(xs, medium);
        padding: 4px 10px;
        padding-inline-end: 28px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-input);
        background: var(--color-surface);
        color: var(--color-text-strong);
        appearance: none;
        cursor: pointer;

        &:hover {
          background: var(--color-surface-muted);
        }

        &:focus-visible {
          outline: none;
          box-shadow: var(--ring-focus);
        }
      }
    }

    .select__chevron {
      position: absolute;
      top: 50%;
      inset-inline-end: 10px;
      color: var(--color-text-subtle);
      transform: translateY(-50%);
      pointer-events: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatContext {
  readonly books = input.required<readonly Book[]>();
  readonly bookId = input.required<string>();
  readonly generalKnowledge = input(false);
  readonly bookChange = output<string>();
  readonly generalKnowledgeChange = output<boolean>();
}
