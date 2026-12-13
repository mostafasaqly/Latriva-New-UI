import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { LanguageService } from '@core/i18n/language.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { Segmented } from '@shared/components/segmented/segmented';
import { segments } from '@shared/utils/segments';

type Kind = 'live' | 'quiz' | 'review';
interface Ev { id: number; day: number; slot: number; title: string; cls: string; time: string; kind: Kind }
const TONE: Record<Kind, string> = { live: 'primary', quiz: 'warning', review: 'success' };
const EVENTS: Ev[] = [
  { id: 1, day: 1, slot: 0, title: 'Calculus Intro', cls: 'Grade 12', time: '09:00', kind: 'live' },
  { id: 2, day: 3, slot: 0, title: 'Algebra II Live', cls: 'Grade 10', time: '09:00', kind: 'live' },
  { id: 3, day: 0, slot: 1, title: 'Physics Lab Live', cls: 'Grade 11', time: '11:00', kind: 'live' },
  { id: 4, day: 2, slot: 1, title: 'Midterm Review', cls: 'Grade 11', time: '11:00', kind: 'review' },
  { id: 5, day: 4, slot: 1, title: 'Weekend Q&A', cls: 'All Grades', time: '11:00', kind: 'review' },
  { id: 6, day: 0, slot: 2, title: 'Weak Ch. Review', cls: 'Grade 10', time: '01:30', kind: 'review' },
  { id: 7, day: 2, slot: 2, title: 'Vectors Quiz Due', cls: 'Grade 11', time: '01:00', kind: 'quiz' },
  { id: 8, day: 0, slot: 3, title: 'Optics Quiz Due', cls: 'Grade 12', time: '03:00', kind: 'quiz' },
  { id: 9, day: 1, slot: 3, title: 'Geometry Live', cls: 'Grade 9', time: '03:00', kind: 'live' },
  { id: 10, day: 3, slot: 3, title: 'Weekly Test Due', cls: 'Grade 9', time: '03:00', kind: 'quiz' },
];

/** Stitch: "Teacher Calendar & Schedule": week grid of live classes, quiz deadlines and review sessions. */
@Component({
  selector: 'app-teacher-calendar-schedule',
  imports: [Button, Icon, ProgressBar, Segmented, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.schedule'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle', { range: range() }) }}</p></div>
        <div class="cp-head__actions">
          <app-segmented [items]="seg(t, 'views', viewKeys)" [value]="view()" (valueChange)="view.set($event)" />
          <button appButton variant="outline" type="button" (click)="offset.set(0)">{{ t('today') }}</button>
          <button appButton type="button" (click)="adding.set(!adding())"><app-icon name="plus" [size]="18" />{{ t('add') }}</button>
        </div>
      </header>

      @if (adding()) {
        <form class="card cp-card add" (submit)="$event.preventDefault(); add(title.value, day.value, slot.value, kind.value); title.value = ''">
          <div class="f"><label class="label" for="cs-t">{{ t('form.title') }}</label><input #title id="cs-t" class="input" required /></div>
          <div class="f"><label class="label" for="cs-d">{{ t('form.day') }}</label><select #day id="cs-d" class="input">@for (d of days(); track d.index) { <option [value]="d.index">{{ d.label }}</option> }</select></div>
          <div class="f"><label class="label" for="cs-s">{{ t('form.time') }}</label><select #slot id="cs-s" class="input">@for (s of slots; track s.i) { <option [value]="s.i">{{ s.label }}</option> }</select></div>
          <div class="f"><label class="label" for="cs-k">{{ t('form.kind') }}</label><select #kind id="cs-k" class="input">@for (k of kinds; track k) { <option [value]="k">{{ t('kinds.' + k) }}</option> }</select></div>
          <button appButton type="submit">{{ t('form.save') }}</button>
        </form>
      }

      <div class="cp-split" style="--cp-side: 400px">
        <section class="card cp-card" [attr.aria-label]="t('grid')">
          <div class="cp-row"><button type="button" class="row-action" [attr.aria-label]="t('prev')" (click)="offset.set(offset() - 1)"><app-icon name="chevron-left" [size]="16" class="flip-rtl" /></button><button type="button" class="row-action" [attr.aria-label]="t('next')" (click)="offset.set(offset() + 1)"><app-icon name="chevron-right" [size]="16" class="flip-rtl" /></button>
            <ul class="legend">@for (k of kinds; track k) { <li [class]="'tone-' + tone[k]"><i></i>{{ t('legends.' + k) }}</li> }</ul></div>
          <div class="grid-wrap"><div class="grid">
            @for (d of days(); track d.index) { <p class="dh" [class.is-today]="d.today"><span class="cp-label">{{ d.short }}</span><span class="dh__n">{{ d.date }}</span></p> }
            @for (s of slots; track s.i) {
              @for (d of days(); track d.index) {
                <div class="cell">@for (e of at(d.index, s.i); track e.id) { <p class="cp-event" [class]="'tone-' + tone[e.kind]"><strong>{{ e.title }}</strong><span>{{ e.cls }} • {{ e.time }}</span></p> }</div>
              }
            }
          </div></div>
        </section>

        <div class="cp-stack">
          <section class="card cp-card"><div class="cp-row"><h2 class="card__title cp-row__main">{{ t('today') }}</h2><span class="cp-meta">{{ todayLabel() }}</span></div>
            <ul class="cp-stack today">@for (e of todayList; track e.id) { <li class="row" [class]="'tone-' + tone[e.kind]"><i></i><div class="cp-row__main"><p class="cp-title">{{ e.title }}</p><p class="cp-meta">{{ e.time }} • {{ e.cls }}</p></div><span class="chip">{{ t('tags.' + e.kind) }}</span></li> }</ul>
          </section>
          <section class="card cp-card"><div class="cp-row"><h2 class="card__title cp-row__main">{{ t('deadlines') }}</h2><a class="card__link" href="javascript:void 0">{{ t('viewAll') }}</a></div>
            <div><p class="cp-row"><span class="cp-title cp-row__main">Vectors &amp; Motion Quiz</span><span class="chip tone-warning">Thu, Oct 24</span></p><p class="cp-meta cp-row"><span class="cp-row__main">Grade 11 Physics</span>{{ t('submitted', { done: 18, total: 30 }) }}</p><app-progress-bar [value]="60" tone="warning" [label]="t('deadlines')" /></div>
            <div><p class="cp-row"><span class="cp-title cp-row__main">Weekly Geometry Test</span><span class="chip tone-primary">Fri, Oct 25</span></p><p class="cp-meta cp-row"><span class="cp-row__main">Grade 9 Mathematics</span>{{ t('submitted', { done: 22, total: 25 }) }}</p><app-progress-bar [value]="88" [label]="t('deadlines')" /></div>
          </section>
        </div>
      </div>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .add { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr auto; align-items: end; gap: 16px; }
    .f { display: flex; flex-direction: column; gap: 6px; }
    @container page (width < 900px) { .add { grid-template-columns: 1fr 1fr; } }
    .legend { display: flex; flex-wrap: wrap; gap: 4px 18px; margin: 0 0 0 auto; padding: 0; list-style: none; li { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--color-text-secondary); } i { width: 8px; height: 8px; border-radius: 50%; background: var(--tone); } }
    .grid-wrap { overflow-x: auto; }
    .grid { display: grid; grid-template-columns: repeat(7, minmax(110px, 1fr)); border: 1px solid var(--color-border-subtle); border-radius: var(--radius-lg); }
    .dh { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px; border-bottom: 1px solid var(--color-border-subtle); background: var(--color-surface-muted); }
    .dh__n { @include mx.type(lg, bold); }
    .dh.is-today .dh__n { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--color-primary); color: var(--color-text-inverse); }
    .cell { min-height: 92px; padding: 8px; border-inline-end: 1px solid var(--color-border-subtle); border-bottom: 1px solid var(--color-border-subtle); }
    .cp-event strong, .cp-event span { display: block; font-size: 12px; } .cp-event strong { margin-bottom: 2px; }
    .today { margin: 0; padding: 0; list-style: none; gap: 12px; }
    .row { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .row i { width: 4px; align-self: stretch; border-radius: 4px; background: var(--tone); }
  `,
})
export class CalendarSchedule {
  private readonly language = inject(LanguageService).language;
  protected readonly seg = segments;
  protected readonly viewKeys = ['week', 'month'];
  protected readonly tone = TONE;
  protected readonly kinds: Kind[] = ['live', 'quiz', 'review'];
  protected readonly slots = [{ i: 0, label: '09:00' }, { i: 1, label: '11:00' }, { i: 2, label: '13:00' }, { i: 3, label: '15:00' }];
  protected readonly view = signal('week');
  protected readonly offset = signal(0);
  protected readonly adding = signal(false);
  private readonly events = signal(EVENTS);
  protected readonly todayList = EVENTS.filter((e) => e.day === 0 && e.slot < 4).slice(0, 3);
  private readonly start = computed(() => {
    const d = new Date(); d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + this.offset() * 7);
    return d;
  });
  protected readonly days = computed(() => Array.from({ length: 7 }, (_, index) => {
    const d = new Date(this.start()); d.setDate(d.getDate() + index);
    return { index, date: d.getDate(), short: d.toLocaleDateString(this.language(), { weekday: 'short' }), label: d.toLocaleDateString(this.language(), { weekday: 'long', day: 'numeric' }), today: d.toDateString() === new Date().toDateString() };
  }));
  protected readonly range = computed(() => {
    const e = new Date(this.start()); e.setDate(e.getDate() + 6);
    const f = (d: Date) => d.toLocaleDateString(this.language(), { month: 'long', day: 'numeric' });
    return `${f(this.start())} – ${f(e)}`;
  });
  protected todayLabel(): string { return new Date().toLocaleDateString(this.language(), { weekday: 'short', month: 'short', day: 'numeric' }); }
  protected at(day: number, slot: number): Ev[] { return this.events().filter((e) => e.day === day && e.slot === slot); }
  protected add(title: string, day: string, slot: string, kind: string): void {
    if (!title.trim()) return;
    this.events.update((all) => [...all, { id: Date.now(), day: +day, slot: +slot, title: title.trim(), cls: '', time: this.slots[+slot].label, kind: kind as Kind }]);
    this.adding.set(false);
  }
}
