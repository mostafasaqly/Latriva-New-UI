import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { LanguageService } from '@core/i18n/language.service';
import { Icon } from '@shared/components/icon/icon';

type Kind = 'exam' | 'quiz' | 'deadline';
interface Ev { day: number; title: string; kid: string; kind: Kind }
const TONE: Record<Kind, string> = { exam: 'danger', quiz: 'warning', deadline: 'primary' };
const EVENTS: Ev[] = [
  { day: 3, title: 'Physics Midterm', kid: 'Omar', kind: 'exam' }, { day: 6, title: 'Fractions Quiz', kid: 'Layla', kind: 'quiz' },
  { day: 9, title: 'Chemistry Lab Report', kid: 'Omar', kind: 'deadline' }, { day: 12, title: 'Algebra Quiz', kid: 'Yusuf', kind: 'quiz' },
  { day: 15, title: 'Math Final', kid: 'Yusuf', kind: 'exam' }, { day: 20, title: 'Science Project', kid: 'Layla', kind: 'deadline' },
  { day: 24, title: 'Biology Quiz', kid: 'Omar', kind: 'quiz' }, { day: 27, title: 'English Exam', kid: 'Layla', kind: 'exam' },
];

/** Stitch: "Calendar (Exams & Deadlines)": month grid plus an upcoming list across all children. */
@Component({
  selector: 'app-parent-calendar',
  imports: [Icon, TranslocoDirective],
  providers: [provideTranslocoScope('parent')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'parent.calendar'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <ul class="legend">@for (k of kinds; track k) { <li [class]="'tone-' + tone[k]"><i></i>{{ t('kinds.' + k) }}</li> }</ul></header>
      <div class="cp-split" style="--cp-side: 360px">
        <section class="card cp-card"><div class="cp-row"><button type="button" class="row-action" [attr.aria-label]="t('prev')" (click)="shift(-1)"><app-icon name="chevron-left" [size]="16" class="flip-rtl" /></button><h2 class="card__title cp-row__main center">{{ monthLabel() }}</h2><button type="button" class="row-action" [attr.aria-label]="t('next')" (click)="shift(1)"><app-icon name="chevron-right" [size]="16" class="flip-rtl" /></button></div>
          <div class="grid">@for (w of weekdays(); track w) { <span class="cp-label wd">{{ w }}</span> }
            @for (b of blanks(); track $index) { <span></span> }
            @for (d of days(); track d) { <div class="cell" [class.is-today]="isToday(d)"><span class="n">{{ d }}</span>@for (e of at(d); track e.title) { <span class="cp-event" [class]="'tone-' + tone[e.kind]">{{ e.title }}</span> }</div> }</div></section>
        <section class="card cp-card"><h2 class="card__title">{{ t('upcoming') }}</h2>
          <ul class="cp-stack list">@for (e of events; track e.title) { <li class="row" [class]="'tone-' + tone[e.kind]"><i></i><div class="cp-row__main"><p class="cp-title">{{ e.title }}</p><p class="cp-meta">{{ e.kid }} · {{ t('day', { n: e.day }) }}</p></div><span class="chip">{{ t('kinds.' + e.kind) }}</span></li> }</ul></section>
      </div>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .legend { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 0; padding: 0; list-style: none; li { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--color-text-secondary); } i { width: 8px; height: 8px; border-radius: 50%; background: var(--tone); } }
    .center { text-align: center; } .list { margin: 0; padding: 0; list-style: none; gap: 10px; }
    .grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
    .wd { text-align: center; padding: 6px 0; }
    .cell { display: flex; flex-direction: column; gap: 3px; min-height: 84px; padding: 6px; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-md); overflow: hidden; }
    .cell.is-today { border-color: var(--color-primary); } .n { font-size: 13px; color: var(--color-text-secondary); }
    .cp-event { font-size: 11px; padding: 2px 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .row { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .row i { width: 4px; align-self: stretch; border-radius: 4px; background: var(--tone); }
  `,
})
export class CalendarDeadlines {
  private readonly lang = inject(LanguageService).language;
  protected readonly tone = TONE; protected readonly events = EVENTS; protected readonly kinds: Kind[] = ['exam', 'quiz', 'deadline'];
  private readonly base = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  protected readonly monthLabel = computed(() => this.base().toLocaleDateString(this.lang(), { month: 'long', year: 'numeric' }));
  protected readonly weekdays = computed(() => Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + i).toLocaleDateString(this.lang(), { weekday: 'short' })));
  protected readonly blanks = computed(() => Array.from({ length: this.base().getDay() }));
  protected readonly days = computed(() => Array.from({ length: new Date(this.base().getFullYear(), this.base().getMonth() + 1, 0).getDate() }, (_, i) => i + 1));
  protected shift(n: number): void { const b = this.base(); this.base.set(new Date(b.getFullYear(), b.getMonth() + n, 1)); }
  protected at(d: number): Ev[] { return EVENTS.filter((e) => e.day === d); }
  protected isToday(d: number): boolean { const n = new Date(), b = this.base(); return n.getDate() === d && n.getMonth() === b.getMonth() && n.getFullYear() === b.getFullYear(); }
}
