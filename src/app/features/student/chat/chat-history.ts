import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { Conversation } from '@core/data/chat.models';
import { BrandLogo } from '@shared/components/brand-logo/brand-logo';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

type Group = 'today' | 'yesterday' | 'earlier';

/** Left column of the chat (Stitch): new chat, search, conversations by day, back to dashboard. */
@Component({
  selector: 'app-chat-history',
  imports: [RouterLink, TranslocoDirective, BrandLogo, Button, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'student.chat'">
      <div class="top">
        <app-brand-logo size="sm" class="logo" />

        <button appButton type="button" [block]="true" class="new" (click)="newChat.emit()">
          <app-icon name="plus" [size]="16" [strokeWidth]="2.5" />
          {{ t('newChat') }}
        </button>

        <label class="search">
          <span class="visually-hidden">{{ t('searchChats') }}</span>
          <app-icon class="search__icon" name="search" [size]="16" />
          <input
            class="search__input"
            type="search"
            [placeholder]="t('searchChats')"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
          />
        </label>
      </div>

      <nav class="groups" [attr.aria-label]="t('history')">
        @for (group of groups(); track group.key) {
          <section class="group">
            <h2 class="group__title">{{ t('groups.' + group.key) }}</h2>
            <ul>
              @for (chat of group.items; track chat.id) {
                <li class="item" [class.is-active]="chat.id === activeId()">
                  @if (editingId() === chat.id) {
                    <input
                      #renameInput
                      class="item__rename"
                      [value]="chat.title"
                      [attr.aria-label]="t('rename')"
                      (keydown.enter)="finishRename(chat.id, $any($event.target).value)"
                      (keydown.escape)="editingId.set(null)"
                      (blur)="finishRename(chat.id, $any($event.target).value)"
                    />
                  } @else {
                    <button
                      type="button"
                      class="item__open"
                      [attr.aria-current]="chat.id === activeId() ? 'page' : null"
                      (click)="select.emit(chat.id)"
                    >
                      <bdi>{{ chat.title }}</bdi>
                    </button>
                    @if (chat.id === activeId()) {
                      <span class="item__tools">
                        <button
                          type="button"
                          class="tool"
                          [attr.aria-label]="t('rename')"
                          [title]="t('rename')"
                          (click)="startRename(chat.id)"
                        >
                          <app-icon name="pencil" [size]="14" />
                        </button>
                        <button
                          type="button"
                          class="tool"
                          [attr.aria-label]="t('delete')"
                          [title]="t('delete')"
                          (click)="remove.emit(chat.id)"
                        >
                          <app-icon name="trash" [size]="14" />
                        </button>
                      </span>
                    }
                  }
                </li>
              }
            </ul>
          </section>
        } @empty {
          <p class="empty">{{ t('noChats') }}</p>
        }
      </nav>

      <footer class="foot">
        <a class="back" [routerLink]="backLink()">
          <app-icon class="flip-rtl" name="arrow-left" [size]="16" />
          {{ t('backToDashboard') }}
        </a>
      </footer>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-direction: column;
      min-height: 0;
      background: var(--color-surface);
    }

    .top {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 16px 16px 0;
    }

    .logo {
      --brand-name-size: var(--text-xl);
      padding: 4px 8px;
    }

    .new {
      padding: 10px 16px;
      font-weight: var(--weight-medium);
      box-shadow: var(--shadow-sm);
    }

    .search {
      position: relative;
      display: block;
    }

    .search__icon {
      position: absolute;
      top: 50%;
      inset-inline-start: 12px;
      color: var(--color-text-subtle);
      transform: translateY(-50%);
    }

    .search__input {
      @include mx.type(sm);
      width: 100%;
      padding: 8px 12px;
      padding-inline-start: 36px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      background: transparent;
      color: var(--color-text-body);

      &::placeholder {
        color: var(--color-text-subtle);
      }

      &:focus {
        border-color: var(--color-primary);
        outline: none;
        box-shadow: 0 0 0 1px var(--color-primary);
      }
    }

    .groups {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 20px;
      min-height: 0;
      margin-top: 20px;
      padding: 0 16px 16px;
      overflow-y: auto;
    }

    .group__title {
      display: block;
      margin-bottom: 6px;
      padding-inline: 8px;
      font-size: 11px;
      line-height: 16px;
      font-weight: var(--weight-semibold);
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--color-text-subtle);
    }

    .group ul {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .item {
      display: flex;
      align-items: center;
      gap: 6px;
      border-radius: var(--radius-input);

      &:hover {
        background: var(--color-surface-muted);
      }

      &.is-active {
        background: var(--color-surface-sunken);
      }
    }

    .item__open {
      @include mx.type(xs);
      flex: 1;
      min-width: 0;
      padding: 8px 10px;
      overflow: hidden;
      text-align: start;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--color-text-secondary);

      .is-active & {
        font-weight: var(--weight-medium);
        color: var(--color-text);
      }
    }

    .item__tools {
      display: flex;
      gap: 6px;
      padding-inline-end: 10px;
    }

    .tool {
      display: grid;
      place-items: center;
      color: var(--color-text-subtle);

      &:hover {
        color: var(--color-text-secondary);
      }
    }

    .item__rename {
      @include mx.type(xs, medium);
      width: 100%;
      padding: 7px 9px;
      border: 1px solid var(--color-primary);
      border-radius: var(--radius-input);
      color: var(--color-text);
      outline: none;
    }

    .empty {
      @include mx.type(xs);
      padding-inline: 8px;
      color: var(--color-text-subtle);
    }

    .foot {
      padding: 16px;
      border-top: 1px solid var(--color-border);
    }

    .back {
      @include mx.type(xs, medium);
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--color-text-secondary);

      &:hover {
        color: var(--color-text);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatHistory {
  readonly conversations = input.required<readonly Conversation[]>();
  readonly activeId = input<string>();
  readonly backLink = input.required<string>();

  readonly select = output<string>();
  readonly newChat = output();
  readonly rename = output<{ id: string; title: string }>();
  readonly remove = output<string>();

  protected readonly query = signal('');
  protected readonly editingId = signal<string | null>(null);
  private readonly injector = inject(Injector);
  private readonly renameInput = viewChild<ElementRef<HTMLInputElement>>('renameInput');

  /** Conversations matching the search, grouped into Today / Yesterday / Earlier. */
  protected readonly groups = computed(() => {
    const query = this.query().trim().toLowerCase();
    const startOfToday = new Date().setHours(0, 0, 0, 0);
    const startOfYesterday = startOfToday - 24 * 3600_000;
    const groupOf = (iso: string): Group => {
      const time = new Date(iso).getTime();
      return time >= startOfToday ? 'today' : time >= startOfYesterday ? 'yesterday' : 'earlier';
    };

    const groups: Record<Group, Conversation[]> = { today: [], yesterday: [], earlier: [] };
    for (const chat of this.conversations()) {
      if (!query || chat.title.toLowerCase().includes(query))
        groups[groupOf(chat.updatedAt)].push(chat);
    }
    return (['today', 'yesterday', 'earlier'] as const)
      .map((key) => ({ key, items: groups[key] }))
      .filter((group) => group.items.length > 0);
  });

  protected startRename(id: string): void {
    this.editingId.set(id);
    afterNextRender(() => this.renameInput()?.nativeElement.select(), { injector: this.injector });
  }

  protected finishRename(id: string, title: string): void {
    if (this.editingId() !== id) return;
    this.editingId.set(null);
    this.rename.emit({ id, title });
  }
}
