import { ChangeDetectionStrategy, Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { LanguageService } from '@core/i18n/language.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';

interface Exam { id: number; title: string; subject: string; icon: IconName; inMs: number; ready: number; done: number; chapters: number; text?: string }
const DAY = 864e5;
const now = Date.now();
const EXAMS: Exam[] = [
  { id: 1, title: 'Biology Midterm Exam', subject: 'Biology', icon: 'sparkle', inMs: 14 * DAY + 6 * 36e5 + 22 * 6e4, ready: 78, done: 6, chapters: 6, text: 'Covers Chapters 1–6: Cell Structure, Genetics, and Molecular Biology.' },
  { id: 2, title: 'Physics Final', subject: 'Physics', icon: 'bulb', inMs: 21 * DAY, ready: 65, done: 5, chapters: 8 },
  { id: 3, title: 'Mathematics Quiz', subject: 'Mathematics', icon: 'list', inMs: 5 * DAY, ready: 90, done: 4, chapters: 4 },
  { id: 4, title: 'Chemistry Midterm', subject: 'Chemistry', icon: 'activity', inMs: 28 * DAY, ready: 54, done: 3, chapters: 6 },
];
const tone = (r: number) => (r >= 80 ? 'success' : r >= 60 ? 'warning' : 'danger');

/** Stitch: "Exam Countdown": the next exam with a live countdown and the others with readiness. */
@Component({
  selector: 'app-student-exam-countdown',
  imports: [Button, Icon, ProgressBar, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.exams'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <button appButton type="button" (click)="adding.set(!adding())"><app-icon name="plus" [size]="18" />{{ t('add') }}</button>
      </header>

      @if (adding()) {
        <form class="card cp-card add" (submit)="$event.preventDefault(); add(name.value, date.value); name.value = ''">
          <div class="add__f"><label class="label" for="ex-n">{{ t('form.name') }}</label><input #name id="ex-n" class="input" required [placeholder]="t('form.namePlaceholder')" /></div>
          <div class="add__f"><label class="label" for="ex-d">{{ t('form.date') }}</label><input #date id="ex-d" class="input" type="date" required /></div>
          <button appButton type="submit">{{ t('form.save') }}</button>
        </form>
      }

      @if (next(); as e) {
        <section class="card hero" [attr.aria-label]="t('next')">
          <div class="hero__main">
            <p class="cp-row"><span class="chip tone-primary"><app-icon name="calendar" [size]="14" />{{ t('nextUp') }}</span><span class="chip tone-warning"><app-icon name="clock" [size]="14" />{{ whenLabel(e) }}</span></p>
            <h2 class="hero__title">{{ e.title }}</h2>
            <p class="cp-muted">{{ e.text ?? t('covers', { count: e.chapters }) }}</p>
            <div><p class="cp-row"><span class="cp-muted cp-row__main">{{ t('coverage') }}</span><span class="hero__ready">{{ t('ready', { pct: e.ready }) }}</span></p><app-progress-bar [value]="e.ready" [label]="t('coverage')" /></div>
            <div><button appButton type="button" (click)="practice()"><app-icon name="bolt" [size]="18" />{{ t('targeted') }}</button></div>
          </div>
          <div class="clock" role="timer" [attr.aria-label]="t('remaining')">
            <p class="cp-label">{{ t('remaining') }}</p>
            <div class="clock__cells">
              @for (c of parts(e); track c.key) { <div class="clock__cell"><span class="clock__n">{{ c.value }}</span><span class="cp-meta">{{ t('units.' + c.key) }}</span></div> }
            </div>
          </div>
        </section>
      }

      <div class="cp-row"><h2 class="card__title cp-row__main">{{ t('upcoming') }}</h2><span class="cp-meta">{{ t('scheduled', { count: others().length }) }}</span></div>
      <ul class="cp-grid list" style="--cp-cols: 3">
        @for (e of others(); track e.id) {
          <li class="card cp-card">
            <div class="cp-row"><span class="icon-tile" [class]="'tone-' + tone(e.ready)"><app-icon [name]="e.icon" [size]="22" /></span><span class="chip cp-end" [class]="'tone-' + tone(e.ready)">@if (e.ready >= 80) { <app-icon name="check-circle" [size]="14" /> }{{ t('ready', { pct: e.ready }) }}</span></div>
            <div><h3 class="cp-title card__title">{{ e.title }}</h3><p class="cp-meta">{{ t('inDays', { count: days(e) }) }} · {{ dateLabel(e) }}</p><p class="cp-meta cp-row"><app-icon name="book-open" [size]="14" />{{ t('covered', { done: e.done, total: e.chapters }) }}</p></div>
            <app-progress-bar [value]="e.ready" [tone]="tone(e.ready)" [label]="e.title" />
            <button appButton variant="soft" [block]="true" type="button" (click)="practice()">{{ t('practice') }}</button>
          </li>
        }
      </ul>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .add { display: grid; grid-template-columns: 2fr 1fr auto; align-items: end; gap: 16px; }
    .add__f { display: flex; flex-direction: column; gap: 6px; }
    @container page (width < 700px) { .add { grid-template-columns: 1fr; } }
    .hero { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 32px; align-items: center; padding: 32px; }
    @container page (width < 900px) { .hero { grid-template-columns: 1fr; padding: 20px; } }
    .hero__main { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
    .hero__title { @include mx.type(3xl, bold); letter-spacing: -0.02em; }
    .hero__ready { @include mx.type(sm, semibold); color: var(--color-primary); }
    .clock { display: flex; flex-direction: column; gap: 12px; padding: 20px; border: 1px solid var(--color-border); border-radius: var(--radius-xl); background: var(--color-surface-muted); }
    .clock__cells { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .clock__cell { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 14px 6px; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-lg); background: var(--color-surface); }
    .clock__n { @include mx.type(4xl, bold); color: var(--color-primary); font-variant-numeric: tabular-nums; }
    .list { margin: 0; padding: 0; list-style: none; }
    .cp-end { margin-inline-start: auto; }
  `,
})
export class ExamCountdown implements OnDestroy {
  private readonly router = inject(Router);
  private readonly language = inject(LanguageService).language;
  protected readonly tone = tone;
  protected readonly adding = signal(false);
  private readonly tick = signal(Date.now());
  private readonly timer = setInterval(() => this.tick.set(Date.now()), 30000);
  private readonly exams = signal<Exam[]>(EXAMS.map((e) => ({ ...e, inMs: e.inMs + now })));
  private readonly sorted = computed(() => [...this.exams()].sort((a, b) => a.inMs - b.inMs));
  /** The exam closest in time (the hero card shows the longest-prepared next one in Stitch: the biology midterm). */
  protected readonly next = computed(() => this.sorted().find((e) => e.id === 1) ?? this.sorted()[0]);
  protected readonly others = computed(() => this.sorted().filter((e) => e.id !== this.next()?.id));
  ngOnDestroy(): void { clearInterval(this.timer); }
  protected parts(e: Exam): { key: string; value: string }[] {
    const left = Math.max(0, e.inMs - this.tick());
    return [
      { key: 'days', value: String(Math.floor(left / DAY)).padStart(2, '0') },
      { key: 'hours', value: String(Math.floor((left % DAY) / 36e5)).padStart(2, '0') },
      { key: 'minutes', value: String(Math.floor((left % 36e5) / 6e4)).padStart(2, '0') },
    ];
  }
  protected days(e: Exam): number { return Math.max(0, Math.ceil((e.inMs - this.tick()) / DAY)); }
  protected dateLabel(e: Exam): string { return new Date(e.inMs).toLocaleDateString(this.language(), { month: 'short', day: 'numeric', year: 'numeric' }); }
  protected whenLabel(e: Exam): string { return new Date(e.inMs).toLocaleString(this.language(), { dateStyle: 'medium', timeStyle: 'short' }); }
  protected practice(): void { void this.router.navigateByUrl('/student/quiz'); }
  protected add(name: string, date: string): void {
    if (!name.trim() || !date) return;
    this.exams.update((all) => [...all, { id: Date.now(), title: name.trim(), subject: '', icon: 'file', inMs: new Date(date).getTime(), ready: 0, done: 0, chapters: 1 }]);
    this.adding.set(false);
  }
}
