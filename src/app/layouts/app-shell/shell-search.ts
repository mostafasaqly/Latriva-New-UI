import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ROLE_HOME, Role } from '@core/auth/role';
import { QuizService } from '@core/data/quiz.service';
import { LanguageService } from '@core/i18n/language.service';
import { NAV_BY_ROLE } from '@core/navigation/nav.config';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';

type Group = 'pages' | 'books' | 'chapters';

interface Result {
  readonly id: string;
  readonly group: Group;
  readonly label: string;
  /** Second line: the book of a chapter, the subject of a book. */
  readonly meta?: string;
  readonly icon: IconName;
  /** English content titles get isolated in the Arabic UI. */
  readonly isolate: boolean;
  readonly open: () => void;
}

const LIMIT: Readonly<Record<Group, number>> = { pages: 4, books: 3, chapters: 5 };
const GROUPS: readonly Group[] = ['pages', 'books', 'chapters'];

/**
 * Top bar search (combobox): the role's pages and, for students, their books and chapters.
 * A book opens the quiz setup on that book; a chapter sets up a quiz on that chapter.
 * Arrow keys move, Enter opens, Escape clears.
 */
@Component({
  selector: 'app-shell-search',
  imports: [TranslocoDirective, Icon],
  templateUrl: './shell-search.html',
  styleUrl: './shell-search.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:click)': 'closeOnOutsideClick($event)' },
})
export class ShellSearch {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  private readonly language = inject(LanguageService).language;
  private readonly quiz = inject(QuizService);
  private readonly injector = inject(Injector);

  readonly role = input.required<Role>();

  protected readonly query = signal('');
  protected readonly open = signal(false);
  protected readonly active = signal(0);

  /** Everything searchable for this role, labels in the current language. */
  private readonly index = computed<Result[]>(() => {
    this.language();
    const role = this.role();
    const home = ROLE_HOME[role];
    const pages = NAV_BY_ROLE[role].map<Result>((item) => ({
      id: 'page-' + item.path,
      group: 'pages',
      label: this.transloco.translate(item.labelKey),
      icon: item.icon,
      isolate: false,
      open: () => this.go([home, item.path]),
    }));
    if (role !== 'student') return pages;

    const books = this.quiz.library();
    return [
      ...pages,
      ...books.map<Result>((book) => ({
        id: 'book-' + book.id,
        group: 'books',
        label: book.title,
        meta: book.subject,
        icon: 'book',
        isolate: true,
        open: () => {
          this.quiz.focusBook(book.id);
          this.go([home, 'quiz'], 2);
        },
      })),
      ...books.flatMap((book) =>
        book.chapters.map<Result>((chapter) => ({
          id: 'chapter-' + chapter.id,
          group: 'chapters',
          label: chapter.title,
          meta: book.title,
          icon: 'book-open',
          isolate: true,
          open: () => {
            this.quiz.focusChapter(book.id, chapter.id);
            this.go([home, 'quiz'], 4);
          },
        })),
      ),
    ];
  });

  /** Matches, best first (title starts with the query), capped per group, in group order. */
  protected readonly results = computed<Result[]>(() => {
    const q = normalize(this.query());
    if (!q) return [];
    const scored = this.index()
      .map((r) => ({ r, at: normalize(`${r.label} ${r.meta ?? ''}`).indexOf(q) }))
      .filter((s) => s.at >= 0);
    return GROUPS.flatMap((group) =>
      scored
        .filter((s) => s.r.group === group)
        .sort((a, b) => Number(a.at !== 0) - Number(b.at !== 0))
        .slice(0, LIMIT[group])
        .map((s) => s.r),
    );
  });

  protected readonly groups = computed(() => {
    const results = this.results();
    return GROUPS.map((group) => ({
      group,
      items: results.flatMap((r, i) => (r.group === group ? [{ r, i }] : [])),
    })).filter((g) => g.items.length);
  });

  protected readonly expanded = computed(() => this.open() && !!this.query().trim());

  protected onInput(value: string): void {
    this.query.set(value);
    this.active.set(0);
    this.open.set(true);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.results().length;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (!count) return;
        event.preventDefault();
        this.open.set(true);
        this.active.update((i) => (i + (event.key === 'ArrowDown' ? 1 : count - 1)) % count);
        this.scrollActive();
        break;
      case 'Enter':
        if (!this.expanded() || !count) return;
        event.preventDefault();
        this.select(this.results()[this.active()]);
        break;
      case 'Escape':
        if (this.expanded()) this.open.set(false);
        else this.query.set('');
        break;
    }
  }

  protected select(result: Result): void {
    result.open();
    this.query.set('');
    this.open.set(false);
    this.host.nativeElement.querySelector('input')?.blur();
  }

  protected closeOnOutsideClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node))
      this.open.set(false);
  }

  private go(commands: string[], step?: number): void {
    void this.router.navigate(commands, step ? { queryParams: { step } } : {});
  }

  private scrollActive(): void {
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector(`#search-option-${this.active()}`)
          ?.scrollIntoView({ block: 'nearest' }),
      { injector: this.injector },
    );
  }
}

function normalize(text: string): string {
  return text.trim().toLocaleLowerCase();
}
