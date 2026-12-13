import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';

type Level = 'easy' | 'medium' | 'hard';
interface Q { id: string; book: string; chapter: string; level: Level; type: 'MCQ'; text: string; answer: string }
const QS: Q[] = [
  { id: 'QB-1042', book: 'Biology Grade 10', chapter: 'Ch. 3: Cell Structure', level: 'easy', type: 'MCQ', text: 'Which organelle is primarily responsible for generating ATP through cellular respiration in eukaryotic cells?', answer: 'Mitochondria' },
  { id: 'QB-1089', book: 'Chemistry Grade 11', chapter: 'Ch. 2: Atomic Bonding', level: 'medium', type: 'MCQ', text: 'Which type of bond is formed when two atoms share one or more pairs of valence electrons equally?', answer: 'Non-polar covalent bond' },
  { id: 'QB-1104', book: 'Physics Grade 10', chapter: 'Ch. 5: Kinematics', level: 'hard', type: 'MCQ', text: 'A projectile is launched at 30° above the horizontal with an initial speed of 40 m/s. Neglecting air resistance, what is its horizontal range? (g = 9.8 m/s²)', answer: '141.4 meters' },
  { id: 'QB-1127', book: 'Mathematics Grade 12', chapter: 'Ch. 4: Derivatives', level: 'medium', type: 'MCQ', text: 'What is the first derivative of f(x) = 3x⁴ − 5x² + 7x − 2 with respect to x?', answer: '12x³ − 10x + 7' },
];
const TONE: Record<Level, string> = { easy: 'success', medium: 'warning', hard: 'danger' };

/** Stitch: "Teacher Question Bank": reusable questions with filters, edit and add to quiz. */
@Component({
  selector: 'app-teacher-question-bank',
  imports: [Button, Icon, Select, SelectOption, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.bank'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <button appButton type="button" (click)="adding.set(!adding())"><app-icon name="plus" [size]="18" />{{ t('add') }}</button>
      </header>

      @if (adding()) {
        <form class="card cp-card" (submit)="$event.preventDefault(); add(text.value, answer.value); text.value = ''; answer.value = ''">
          <label class="label" for="qb-t">{{ t('form.question') }}</label><textarea #text id="qb-t" class="input" rows="2" required></textarea>
          <label class="label" for="qb-a">{{ t('form.answer') }}</label><input #answer id="qb-a" class="input" required />
          <div><button appButton type="submit">{{ t('form.save') }}</button></div>
        </form>
      }

      <div class="card cp-card">
        <div class="filters filters--flat">
          <div class="filters__field filters__field--wide"><div class="search-field"><app-icon name="search" [size]="16" /><input class="input" type="search" [attr.aria-label]="t('search')" [placeholder]="t('searchPlaceholder')" [value]="search()" (input)="search.set($any($event.target).value)" /></div></div>
          <div class="filters__field"><app-select [label]="t('book')" [value]="book()" (valueChange)="book.set($event)"><app-option value="">{{ t('allBooks') }}</app-option>@for (b of books; track b) { <app-option [value]="b">{{ b }}</app-option> }</app-select></div>
        </div>
        <div class="cp-row"><div class="cp-pills"><button type="button" class="cp-pill" [class.is-active]="!level()" (click)="level.set('')">{{ t('levels.all') }}</button>@for (l of levels; track l) { <button type="button" class="cp-pill" [class.is-active]="level() === l" (click)="level.set(l)">{{ t('levels.' + l) }}</button> }</div><span class="cp-meta cp-end">{{ t('showing', { count: shown().length }) }}</span></div>
      </div>

      <ul class="list">
        @for (q of shown(); track q.id) {
          <li class="card cp-card">
            <div class="cp-row"><span class="chip tone-primary"><app-icon name="book-open" [size]="14" />{{ q.book }} • {{ q.chapter }}</span><span class="chip" [class]="'tone-' + tone[q.level]">{{ t('levels.' + q.level) }}</span><span class="chip tone-neutral">{{ q.type }}</span><span class="cp-meta cp-end">ID #{{ q.id }}</span></div>
            <h2 class="cp-title q">{{ q.text }}</h2>
            <p class="answer"><app-icon name="check-circle" [size]="18" /><span class="cp-muted">{{ t('correct') }}</span><strong>{{ q.answer }}</strong></p>
            <div class="actions"><button appButton variant="ghost" type="button"><app-icon name="pencil" [size]="16" />{{ t('edit') }}</button><button appButton variant="soft" type="button" (click)="toggle(q.id)"><app-icon [name]="picked().has(q.id) ? 'check' : 'plus'" [size]="16" />{{ picked().has(q.id) ? t('added') : t('addToQuiz') }}</button></div>
          </li>
        } @empty { <li class="card cp-empty">{{ t('empty') }}</li> }
      </ul>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .filters--flat { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; }
    .list { display: flex; flex-direction: column; gap: 16px; margin: 0; padding: 0; list-style: none; }
    .cp-end { margin-inline-start: auto; }
    .q { @include mx.type(lg, bold); white-space: normal; }
    .answer { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-radius: var(--radius-lg); background: var(--color-surface-muted); color: var(--color-success-strong); }
    .answer strong { color: var(--color-text); }
    .actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 14px; border-top: 1px solid var(--color-border-subtle); }
  `,
})
export class QuestionBank {
  protected readonly tone = TONE;
  protected readonly levels: Level[] = ['easy', 'medium', 'hard'];
  protected readonly books = [...new Set(QS.map((q) => q.book))];
  protected readonly items = signal(QS);
  protected readonly adding = signal(false);
  protected readonly search = signal('');
  protected readonly book = signal('');
  protected readonly level = signal('');
  protected readonly picked = signal(new Set<string>());
  protected readonly shown = computed(() => {
    const s = this.search().trim().toLowerCase();
    return this.items().filter((q) => (!this.book() || q.book === this.book()) && (!this.level() || q.level === this.level()) && (!s || q.text.toLowerCase().includes(s)));
  });
  protected toggle(id: string): void {
    this.picked.update((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }
  protected add(text: string, answer: string): void {
    if (!text.trim() || !answer.trim()) return;
    this.items.update((all) => [{ id: `QB-${1200 + all.length}`, book: this.books[0], chapter: 'Ch. 1', level: 'medium', type: 'MCQ', text: text.trim(), answer: answer.trim() }, ...all]);
    this.adding.set(false);
  }
}
