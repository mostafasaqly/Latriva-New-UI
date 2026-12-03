import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { Book } from '@core/data/chat.models';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';

/** Header controls of the chat: which book answers come from, and whether general knowledge may be added. */
@Component({
  selector: 'app-chat-context',
  imports: [Select, SelectOption, TranslocoDirective, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'student.chat'">
      <div class="context__book">
        <app-icon name="book-open" [size]="14" />
        <span class="context__label" id="chat-book-label">{{ t('book') }}</span>
        <app-select
          variant="inline"
          labelledBy="chat-book-label"
          [value]="bookId()"
          (valueChange)="bookChange.emit($event)"
        >
          @for (book of books(); track book.id) {
            <app-option [value]="book.id">{{ book.title }}</app-option>
          }
        </app-select>
      </div>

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
