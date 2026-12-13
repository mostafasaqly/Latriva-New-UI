import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { LanguageService } from '@core/i18n/language.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { Segmented } from '@shared/components/segmented/segmented';
import { segments } from '@shared/utils/segments';

type Kind = 'quiz' | 'review' | 'weak' | 'chat';
interface Session { id: number; day: number; time: string; title: string; note: string; kind: Kind }
interface Task { id: number; title: string; meta: string; done: boolean }

const KIND_TONE: Record<Kind, string> = { quiz: 'primary', review: 'success', weak: 'warning', chat: 'violet' };
const SESSIONS: Session[] = [
  { id: 1, day: 0, time: '4:00 PM', title: 'Biology Ch. 4 Quiz', note: '25', kind: 'quiz' },
  { id: 2, day: 0, time: '6:00 PM', title: 'Daily Flashcards', note: '12', kind: 'review' },
  { id: 3, day: 0, time: '7:30 PM', title: "Physics Newton's Laws", note: '', kind: 'weak' },
  { id: 4, day: 1, time: '5:30 PM', title: 'AI Concept Check', note: 'Cell Division', kind: 'chat' },
  { id: 5, day: 2, time: '4:30 PM', title: 'Chemistry Mock Quiz', note: 'Ch. 2 & 3', kind: 'quiz' },
  { id: 6, day: 2, time: '7:00 PM', title: 'Daily Review', note: '15', kind: 'review' },
  { id: 7, day: 3, time: '11:00 AM', title: 'Chemical Bonds', note: '', kind: 'weak' },
  { id: 8, day: 4, time: '5:00 PM', title: 'Weekly Recap', note: '', kind: 'review' },
];
const DEADLINES: { id: string; icon: IconName; tone: string; title: string; text: string; inDays: number }[] = [
  { id: 'bio', icon: 'sparkle', tone: 'primary', title: 'Biology Midterm Exam', text: 'Chapters 1–5', inDays: 6 },
  { id: 'math', icon: 'list', tone: 'success', title: 'Math Problem Set 4', text: 'Quadratic Equations', inDays: 9 },
  { id: 'phys', icon: 'bulb', tone: 'warning', title: 'Physics Lab Report', text: "Newton's Laws", inDays: 14 },
];

/** Stitch: "Study Planner & Calendar": week/month calendar, today's tasks, weekly goal, deadlines. */
@Component({
  selector: 'app-student-study-planner',
  imports: [Button, Icon, ProgressBar, RouterLink, Segmented, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.planner'">
      <header class="cp-head">
        <div>
          <h1 class="page-intro__title">{{ t('title') }}</h1>
          <p class="page-intro__text">{{ t('subtitle') }}</p>
        </div>
        <div class="cp-head__actions">
          <app-segmented [items]="seg(t, 'views', viewKeys)" [value]="view()" (valueChange)="view.set($event)" />
          <button appButton type="button" (click)="adding.set(!adding())"><app-icon name="plus" [size]="18" />{{ t('add') }}</button>
        </div>
      </header>

      @if (adding()) {
        <form class="card cp-card add" (submit)="$event.preventDefault(); add(title.value, time.value, day.value); title.value = ''">
          <div class="add__field"><label class="label" for="pl-title">{{ t('form.title') }}</label><input #title id="pl-title" class="input" required [placeholder]="t('form.titlePlaceholder')" /></div>
          <div class="add__field"><label class="label" for="pl-day">{{ t('form.day') }}</label>
            <select #day id="pl-day" class="input">@for (d of days(); track d.index) { <option [value]="d.index">{{ d.label }}</option> }</select></div>
          <div class="add__field"><label class="label" for="pl-time">{{ t('form.time') }}</label><input #time id="pl-time" class="input" type="time" value="17:00" /></div>
          <button appButton type="submit">{{ t('form.save') }}</button>
        </form>
      }

      <div class="cp-split" style="--cp-side: 380px">
        <section class="card cp-card" aria-labelledby="pl-cal">
          <div class="card__header">
            <h2 class="card__title" id="pl-cal">{{ rangeLabel() }}</h2>
            <div class="nav">
              <button type="button" class="row-action" [attr.aria-label]="t('prev')" (click)="shift(-1)"><app-icon name="chevron-left" [size]="16" class="flip-rtl" /></button>
              <button type="button" class="today" (click)="offset.set(0)">{{ t('today') }}</button>
              <button type="button" class="row-action" [attr.aria-label]="t('next')" (click)="shift(1)"><app-icon name="chevron-right" [size]="16" class="flip-rtl" /></button>
            </div>
          </div>
          <ul class="legend">
            @for (k of kinds; track k) { <li [class]="'tone-' + tone[k]"><span class="dot"></span>{{ t('kinds.' + k) }}</li> }
          </ul>
          @if (view() === 'week') {
            <ol class="week">
              @for (d of days(); track d.index) {
                <li class="day" [class.is-today]="d.today">
                  <p class="day__head"><span class="cp-label">{{ d.short }}{{ d.today ? ' · ' + t('todayShort') : '' }}</span><span class="day__num">{{ d.date }}</span></p>
                  @for (s of sessionsOf(d.index); track s.id) {
                    <p class="cp-event" [class]="'tone-' + tone[s.kind]"><span class="ev__time">{{ s.time }}</span><span class="ev__title">{{ s.title }}</span><span class="ev__note">{{ s.note ? (s.kind === 'quiz' ? t('questions', { count: +s.note || 0 }) : s.note) : t('kinds.' + s.kind) }}</span></p>
                  }
                </li>
              }
            </ol>
          } @else {
            <ol class="month">
              @for (d of monthDays(); track d.key) {
                <li class="cell" [class.is-today]="d.today" [class.is-out]="d.out">
                  <span class="cell__num">{{ d.date }}</span>
                  @if (d.count) { <span class="cell__dots">@for (n of d.dots; track $index) { <i></i> }</span> }
                </li>
              }
            </ol>
          }
        </section>

        <div class="cp-stack">
          <section class="card cp-card" aria-labelledby="pl-tasks">
            <div class="card__header"><h2 class="card__title" id="pl-tasks">{{ t('tasks') }}</h2><span class="chip tone-primary">{{ t('doneOf', { done: doneCount(), total: tasks().length }) }}</span></div>
            <ul class="cp-list">
              @for (k of tasks(); track k.id) {
                <li>
                  <label class="cp-row task">
                    <input type="checkbox" class="checkbox" [checked]="k.done" (change)="toggle(k.id)" />
                    <span class="cp-row__main"><span class="cp-title" [class.is-done]="k.done">{{ k.title }}</span><span class="cp-meta">{{ k.meta }}</span></span>
                  </label>
                </li>
              }
            </ul>
          </section>
          <section class="card cp-card">
            <div class="card__header"><h2 class="card__title">{{ t('goal') }}</h2><span class="goal__pct">75%</span></div>
            <p class="cp-muted"><strong>4h 30m</strong> / 6h 00m {{ t('studied') }}</p>
            <app-progress-bar [value]="75" [label]="t('goal')" />
            <p class="cp-row"><span class="cp-meta cp-row__main">{{ t('remaining', { time: '1h 30m' }) }}</span><span class="goal__ok">{{ t('onTrack') }}</span></p>
          </section>
          <section class="card cp-card">
            <div class="card__header"><h2 class="card__title">{{ t('deadlines') }}</h2><a class="card__link" routerLink="/student/exam-countdown">{{ t('viewAll') }}</a></div>
            <ul class="cp-list">
              @for (d of deadlines; track d.id) {
                <li class="cp-row">
                  <span class="icon-tile" [class]="'tone-' + d.tone"><app-icon [name]="d.icon" [size]="20" /></span>
                  <span class="cp-row__main"><span class="cp-title">{{ d.title }}</span><span class="cp-meta">{{ d.text }}</span></span>
                  <span class="chip" [class]="d.inDays <= 7 ? 'tone-warning' : 'tone-neutral'">{{ dateIn(d.inDays) }}</span>
                </li>
              }
            </ul>
          </section>
        </div>
      </div>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .add { display: grid; grid-template-columns: 2fr 1fr 1fr auto; align-items: end; gap: 16px; }
    .add__field { display: flex; flex-direction: column; gap: 6px; }
    @container page (width < 760px) { .add { grid-template-columns: minmax(0, 1fr); } }
    .nav { display: flex; align-items: center; gap: 8px; }
    .today { @include mx.type(sm, medium); padding: 6px 14px; border: 1px solid var(--color-border); border-radius: var(--radius-input); background: var(--color-surface); }
    .legend { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 0; padding: 0 0 12px; list-style: none; border-bottom: 1px solid var(--color-border-subtle);
      li { @include mx.type(xs); display: inline-flex; align-items: center; gap: 6px; color: var(--color-text-secondary); } }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--tone); }
    .week { display: grid; grid-template-columns: repeat(7, minmax(112px, 1fr)); gap: 8px; margin: 0; padding: 0 0 4px; overflow-x: auto; list-style: none; }
    .day { display: flex; flex-direction: column; gap: 8px; min-height: 280px; padding: 10px; border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .day.is-today { border: 1px solid var(--color-primary-soft-border); background: var(--color-primary-wash); }
    .day__head { display: flex; flex-direction: column; align-items: center; gap: 4px; padding-bottom: 8px; border-bottom: 1px solid var(--color-border-subtle); }
    .day__num { @include mx.type(lg, bold); }
    .is-today .day__num { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--color-primary); color: var(--color-text-inverse); }
    .ev__time, .ev__title, .ev__note { display: block; }
    .ev__time { @include mx.type(xs, semibold); }
    .ev__title { @include mx.type(xs, bold); margin-block: 2px; color: var(--color-text); }
    .ev__note { @include mx.type(xs); opacity: 0.85; }
    .month { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; margin: 0; padding: 0; list-style: none; }
    .cell { display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 56px; padding: 8px 4px; border-radius: var(--radius-md); background: var(--color-surface-muted); }
    .cell.is-out { opacity: 0.45; }
    .cell.is-today { outline: 2px solid var(--color-primary); }
    .cell__num { @include mx.type(sm, medium); }
    .cell__dots { display: flex; gap: 3px; i { width: 6px; height: 6px; border-radius: 50%; background: var(--color-primary); } }
    .task { cursor: pointer; }
    .is-done { text-decoration: line-through; color: var(--color-text-muted); }
    .goal__pct { @include mx.type(sm, bold); color: var(--color-primary); }
    .goal__ok { @include mx.type(xs, semibold); color: var(--color-success-strong); }
  `,
})
export class StudyPlanner {
  protected readonly seg = segments;
  protected readonly viewKeys = ['week', 'month'];
  protected readonly kinds = Object.keys(KIND_TONE) as Kind[];
  protected readonly tone = KIND_TONE;
  protected readonly deadlines = DEADLINES;
  protected readonly view = signal('week');
  protected readonly offset = signal(0);
  protected readonly adding = signal(false);
  private readonly sessions = signal<Session[]>(SESSIONS);
  protected readonly tasks = signal<Task[]>([
    { id: 1, title: 'Review Biology Ch. 3 notes', meta: '2:30 PM', done: true },
    { id: 2, title: 'Complete 10 Math warm-up problems', meta: '3:15 PM', done: true },
    { id: 3, title: 'Biology Ch. 4 Quiz', meta: '4:00 PM', done: false },
    { id: 4, title: 'Daily Flashcards (12 cards)', meta: '6:00 PM', done: false },
  ]);
  protected readonly doneCount = computed(() => this.tasks().filter((x) => x.done).length);
  private readonly language = inject(LanguageService).language;
  private nextId = 100;

  private readonly today = new Date();
  /** Monday of the shown week (week view) or first day of the shown month. */
  private readonly start = computed(() => {
    const d = new Date(this.today);
    d.setHours(0, 0, 0, 0);
    if (this.view() === 'week') {
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + this.offset() * 7);
    } else {
      d.setDate(1);
      d.setMonth(d.getMonth() + this.offset());
    }
    return d;
  });

  private fmt(d: Date, opts: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(this.language(), opts).format(d);
  }
  protected readonly days = computed(() =>
    Array.from({ length: 7 }, (_, index) => {
      const d = new Date(this.start());
      d.setDate(d.getDate() + index);
      return { index, date: d.getDate(), short: this.fmt(d, { weekday: 'short' }), label: this.fmt(d, { weekday: 'long', day: 'numeric' }), today: d.toDateString() === this.today.toDateString() };
    }),
  );
  protected readonly rangeLabel = computed(() => {
    const s = this.start();
    if (this.view() === 'month') return this.fmt(s, { month: 'long', year: 'numeric' });
    const e = new Date(s);
    e.setDate(e.getDate() + 6);
    return `${this.fmt(s, { month: 'short', day: 'numeric' })} – ${this.fmt(e, { month: 'short', day: 'numeric' })}`;
  });
  protected readonly monthDays = computed(() => {
    const first = this.start();
    const lead = (first.getDay() + 6) % 7;
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(first);
      d.setDate(1 - lead + i);
      const count = i % 5 === 1 ? 2 : i % 7 === 3 ? 1 : 0;
      return { key: d.getTime(), date: d.getDate(), out: d.getMonth() !== first.getMonth(), today: d.toDateString() === this.today.toDateString(), count, dots: Array(count) };
    });
  });

  protected sessionsOf(day: number): Session[] {
    return this.sessions().filter((s) => s.day === day);
  }
  protected shift(by: number): void {
    this.offset.update((o) => o + by);
  }
  protected toggle(id: number): void {
    this.tasks.update((all) => all.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  }
  protected add(title: string, time: string, day: string): void {
    if (!title.trim()) return;
    const [h, m] = time.split(':').map(Number);
    const label = new Date(2000, 0, 1, h, m).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' });
    this.sessions.update((all) => [...all, { id: this.nextId++, day: +day, time: label, title: title.trim(), note: '', kind: 'review' }]);
    this.adding.set(false);
  }
  protected dateIn(days: number): string {
    const d = new Date(this.today);
    d.setDate(d.getDate() + days);
    return this.fmt(d, { month: 'short', day: 'numeric' });
  }
}
