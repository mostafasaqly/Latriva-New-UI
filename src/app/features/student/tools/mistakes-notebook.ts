import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Segmented } from '@shared/components/segmented/segmented';
import { Select, SelectOption } from '@shared/components/select/select';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { segments } from '@shared/utils/segments';

interface Mistake { id: number; book: string; chapter: string; question: string; yours: string; correct: string; why: string; mastered: boolean }
const MISTAKES: Mistake[] = [
  { id: 1, book: 'Biology', chapter: 'Photosynthesis', question: 'Where do the light-dependent reactions take place?', yours: 'A. Stroma', correct: 'B. Thylakoid membranes', why: 'The light-dependent reactions of photosynthesis occur in the thylakoid membranes of the chloroplast, where chlorophyll absorbs light energy to produce ATP and NADPH. The stroma is where the Calvin cycle (light-independent reactions) takes place.', mastered: false },
  { id: 2, book: 'Mathematics', chapter: 'Quadratic Equations', question: 'If the discriminant is less than zero, how many real solutions does the quadratic equation have?', yours: 'B. One', correct: 'C. None', why: 'A negative discriminant (b² − 4ac < 0) means the square root is not a real number, so the equation has no real solutions.', mastered: false },
  { id: 3, book: 'Chemistry', chapter: 'Chemical Bonds', question: 'Which bond involves the complete transfer of electrons from one atom to another?', yours: 'A. Covalent', correct: 'B. Ionic', why: 'In an ionic bond one atom gives its electrons to another, producing oppositely charged ions that attract each other.', mastered: true },
  { id: 4, book: 'Physics', chapter: "Newton's Laws", question: 'What is the net force on an object moving at constant velocity?', yours: 'B. Equal to its weight', correct: 'A. Zero', why: "By Newton's first law, constant velocity means no acceleration, so the forces balance and the net force is zero.", mastered: false },
];

/** Stitch: "Mistakes Notebook": wrong answers with the correct one and why, to practise or mark mastered. */
@Component({
  selector: 'app-student-mistakes-notebook',
  imports: [Button, Icon, Segmented, Select, SelectOption, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.mistakes'">
      <header class="cp-head">
        <div>
          <h1 class="page-intro__title">{{ t('title') }}</h1>
          <p class="page-intro__text">{{ t('subtitle') }}</p>
        </div>
        <button appButton type="button" [disabled]="!unresolved()" (click)="practice()"><app-icon name="play" [size]="18" />{{ t('practice') }}</button>
      </header>

      <section class="cp-kpis">
        <app-stat-card layout="inline" icon="bullets" tone="danger" [label]="t('total')" [value]="items().length" />
        <app-stat-card layout="inline" icon="check-circle" tone="success" [label]="t('masteredKpi')" [value]="items().length - unresolved()" [trend]="t('cleared', { pct: clearedPct() })" />
        <app-stat-card layout="inline" icon="flame" tone="warning" [label]="t('needs')" [value]="unresolved()" [trend]="t('priority')" />
      </section>

      <div class="card filters">
        <div class="filters__field filters__field--wide">
          <label class="label" for="mn-search">{{ t('search') }}</label>
          <div class="search-field"><app-icon name="search" [size]="16" /><input id="mn-search" class="input" type="search" [placeholder]="t('searchPlaceholder')" [value]="search()" (input)="search.set($any($event.target).value)" /></div>
        </div>
        <div class="filters__field"><label class="label" for="mn-book">{{ t('book') }}</label>
          <app-select inputId="mn-book" [value]="book()" (valueChange)="book.set($event)"><app-option value="">{{ t('allBooks') }}</app-option>@for (b of books; track b) { <app-option [value]="b">{{ b }}</app-option> }</app-select></div>
        <app-segmented size="sm" [items]="seg(t, 'status', statusKeys)" [value]="status()" (valueChange)="status.set($event)" />
      </div>

      <ul class="list">
        @for (m of shown(); track m.id) {
          <li class="card">
            <button type="button" class="head" [attr.aria-expanded]="open() === m.id" (click)="open.set(open() === m.id ? 0 : m.id)">
              <span class="head__main">
                <span class="tags"><span class="chip tone-primary">{{ m.book }} · {{ m.chapter }}</span>
                  @if (m.mastered) { <span class="chip tone-success"><app-icon name="check-circle" [size]="14" />{{ t('mastered') }}</span> } @else { <span class="chip tone-warning"><app-icon name="clock" [size]="14" />{{ t('needsPractice') }}</span> }</span>
                <span class="cp-title q">{{ m.question }}</span>
              </span>
              <app-icon [name]="open() === m.id ? 'chevron-up' : 'chevron-down'" [size]="20" />
            </button>
            @if (open() === m.id) {
              <div class="body">
                <div class="answers">
                  <p class="answer answer--bad"><span class="cp-label">{{ t('yourAnswer') }}</span>{{ m.yours }}</p>
                  <p class="answer answer--good"><span class="cp-label">{{ t('correctAnswer') }}</span>{{ m.correct }}</p>
                </div>
                <div class="why"><p class="cp-label">{{ t('why') }}</p><p class="cp-muted">{{ m.why }}</p></div>
                <div class="actions">
                  <button appButton variant="outline" type="button" (click)="similar(m)"><app-icon name="sparkles" [size]="16" />{{ t('similar') }}</button>
                  <button appButton variant="success" type="button" (click)="toggle(m.id)"><app-icon name="check" [size]="16" />{{ m.mastered ? t('reopen') : t('markMastered') }}</button>
                </div>
              </div>
            }
          </li>
        } @empty {
          <li class="card cp-empty">{{ t('empty') }}</li>
        }
      </ul>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .filters { align-items: flex-end; }
    .list { display: flex; flex-direction: column; gap: 16px; margin: 0; padding: 0; list-style: none; }
    .head { display: flex; align-items: center; gap: 16px; width: 100%; padding: 20px 24px; text-align: start; color: var(--color-text-muted); }
    .head__main { display: flex; flex: 1; flex-direction: column; gap: 10px; min-width: 0; }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; }
    .q { @include mx.type(base, semibold); white-space: normal; }
    .body { display: flex; flex-direction: column; gap: 16px; padding: 0 24px 24px; border-top: 1px solid var(--color-border-subtle); padding-top: 20px; }
    .answers { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @container page (width < 640px) { .answers { grid-template-columns: 1fr; } }
    .answer { @include mx.type(sm, medium); display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; border: 1px solid; border-radius: var(--radius-lg); }
    .answer--bad { border-color: var(--color-danger-soft-border); background: var(--color-danger-soft); color: var(--color-danger-strong); }
    .answer--good { border-color: var(--color-success-soft-border); background: var(--color-success-soft); color: var(--color-success-strong); }
    .why { display: flex; flex-direction: column; gap: 6px; padding: 16px; border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .actions { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; }
  `,
})
export class MistakesNotebook {
  private readonly router = inject(Router);
  protected readonly seg = segments;
  protected readonly statusKeys = ['all', 'unresolved', 'mastered'];
  protected readonly books = [...new Set(MISTAKES.map((m) => m.book))];
  protected readonly items = signal(MISTAKES);
  protected readonly search = signal('');
  protected readonly book = signal('');
  protected readonly status = signal('all');
  protected readonly open = signal(1);
  protected readonly unresolved = computed(() => this.items().filter((m) => !m.mastered).length);
  protected readonly clearedPct = computed(() => Math.round(((this.items().length - this.unresolved()) / this.items().length) * 100));
  protected readonly shown = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.items().filter(
      (m) =>
        (!this.book() || m.book === this.book()) &&
        (this.status() === 'all' || (this.status() === 'mastered') === m.mastered) &&
        (!q || (m.question + m.chapter).toLowerCase().includes(q)),
    );
  });
  protected toggle(id: number): void {
    this.items.update((all) => all.map((m) => (m.id === id ? { ...m, mastered: !m.mastered } : m)));
  }
  protected practice(): void {
    void this.router.navigateByUrl('/student/quiz');
  }
  protected similar(_m: Mistake): void {
    void this.router.navigateByUrl('/student/quiz');
  }
}
