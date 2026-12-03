import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { SourceRef } from '@core/data/chat.models';
import { Icon } from '@shared/components/icon/icon';

/** Book reference under an AI answer: "Biology Grade 10  Chapter 4 · Photosynthesis · p. 82". */
@Component({
  selector: 'app-source-chip',
  imports: [TranslocoDirective, Icon],
  template: `
    <span class="icon tone-success" aria-hidden="true"
      ><app-icon name="book-open" [size]="14"
    /></span>
    <span class="text" *transloco="let t; prefix: 'student.chat'">
      <span class="book">{{ bookTitle() }}</span>
      @if (source().chapter !== undefined) {
        <span class="where">
          {{
            t('sourceWhere', {
              chapter: source().chapter,
              section: source().section,
              page: source().page,
            })
          }}
        </span>
      }
    </span>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      @include mx.type(xs);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      max-width: 100%;
      padding: 6px 10px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      background: var(--color-surface);
    }

    .icon {
      display: grid;
      flex: none;
      place-items: center;
      width: 20px;
      height: 20px;
      border-radius: var(--radius-sm);
      background: var(--tone-soft);
      color: var(--tone-text);
    }

    .text {
      min-width: 0;
    }

    .book {
      font-weight: var(--weight-medium);
      color: var(--color-text-strong);
    }

    .where {
      margin-inline-start: 4px;
      font-size: 11px;
      color: var(--color-text-subtle);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SourceChip {
  readonly source = input.required<SourceRef>();
  readonly bookTitle = input.required<string>();
}
