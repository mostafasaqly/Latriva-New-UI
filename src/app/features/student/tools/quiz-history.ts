import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';
import { StatCard } from '@shared/components/stat-card/stat-card';

type Level = 'easy' | 'medium' | 'hard';
interface Run { id: number; title: string; subject: string; daysAgo: number; hour: string; score: number; total: number; level: Level; time: string }
const RUNS: Run[] = [
  { id: 1, title: 'Cell Division & Mitosis', subject: 'Biology', daysAgo: 0, hour: '4:15 PM', score: 14, total: 15, level: 'medium', time: '16m 40s' },
  { id: 2, title: 'Atomic Structure Basics', subject: 'Chemistry', daysAgo: 1, hour: '7:30 PM', score: 18, total: 20, level: 'easy', time: '12m 15s' },
  { id: 3, title: 'Newton’s Laws of Motion', subject: 'Physics', daysAgo: 12, hour: '5:10 PM', score: 9, total: 15, level: 'hard', time: '22m 05s' },
  { id: 4, title: 'Quadratic Equations', subject: 'Mathematics', daysAgo: 14, hour: '8:45 PM', score: 10, total: 15, level: 'medium', time: '15m 50s' },
  { id: 5, title: 'Photosynthesis Deep Dive', subject: 'Biology', daysAgo: 19, hour: '3:20 PM', score: 17, total: 20, level: 'hard', time: '19m 10s' },
  { id: 6, title: 'Chemical Bonds', subject: 'Chemistry', daysAgo: 23, hour: '6:00 PM', score: 10, total: 10, level: 'easy', time: '8m 45s' },
];
const LEVEL_TONE: Record<Level, string> = { easy: 'neutral', medium: 'primary', hard: 'danger' };

/** Stitch: "Quiz History": every finished quiz with score, difficulty and duration. */
@Component({
  selector: 'app-student-quiz-history',
  imports: [Button, Icon, RouterLink, Select, SelectOption, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.history'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <a appButton routerLink="/student/quiz"><app-icon name="plus" [size]="18" />{{ t('newQuiz') }}</a>
      </header>

      <section class="cp-kpis">
        <app-stat-card icon="file" tone="primary" [label]="t('total')" [value]="48" [trend]="t('thisMonth', { count: 16 })" />
        <app-stat-card icon="target" tone="success" [label]="t('average')" [value]="avg() + '%'" [trend]="t('vsLastWeek', { pct: 4 })" />
        <app-stat-card icon="award" tone="warning" [label]="t('best')" [value]="'Biology · 88%'" [trend]="t('completed', { count: 16 })" />
        <app-stat-card icon="clock" tone="neutral" [label]="t('time')" [value]="'11h 40m'" [trend]="t('avgPer', { time: '14m 35s' })" />
      </section>

      <div class="card filters">
        <div class="filters__field filters__field--wide"><label class="label" for="qh-s">{{ t('search') }}</label>
          <div class="search-field"><app-icon name="search" [size]="16" /><input id="qh-s" class="input" type="search" [placeholder]="t('searchPlaceholder')" [value]="search()" (input)="search.set($any($event.target).value)" /></div></div>
        <div class="filters__field"><label class="label" for="qh-sub">{{ t('subject') }}</label>
          <app-select inputId="qh-sub" [value]="subject()" (valueChange)="subject.set($event)"><app-option value="">{{ t('allSubjects') }}</app-option>@for (s of subjects; track s) { <app-option [value]="s">{{ s }}</app-option> }</app-select></div>
        <div class="filters__field"><label class="label" for="qh-lv">{{ t('difficulty') }}</label>
          <app-select inputId="qh-lv" [value]="level()" (valueChange)="level.set($event)"><app-option value="">{{ t('allLevels') }}</app-option>@for (l of levels; track l) { <app-option [value]="l">{{ t('levels.' + l) }}</app-option> }</app-select></div>
      </div>

      <section class="card table-card">
        <p class="table-card__head" aria-live="polite">{{ t('showing', { shown: runs().length, total: 48 }) }}</p>
        @if (runs().length) {
          <div class="table-scroll"><table class="data-table">
            <thead><tr><th scope="col">{{ t('cols.quiz') }}</th><th scope="col">{{ t('cols.date') }}</th><th scope="col">{{ t('cols.questions') }}</th><th scope="col">{{ t('cols.difficulty') }}</th><th scope="col">{{ t('cols.score') }}</th><th scope="col">{{ t('cols.duration') }}</th><th scope="col" class="is-end">{{ t('cols.actions') }}</th></tr></thead>
            <tbody>
              @for (r of runs(); track r.id) {
                <tr>
                  <td><p class="who__name">{{ r.title }}</p><p class="who__meta">{{ r.subject }}</p></td>
                  <td>{{ day(r) }}</td>
                  <td class="is-strong">{{ r.score }}/{{ r.total }}</td>
                  <td><span class="chip" [class]="'tone-' + tone[r.level]">{{ t('levels.' + r.level) }}</span></td>
                  <td><span class="chip" [class]="pct(r) >= 80 ? 'tone-success' : 'tone-warning'"><app-icon [name]="pct(r) >= 80 ? 'check-circle' : 'clock'" [size]="14" />{{ pct(r) }}%</span></td>
                  <td>{{ r.time }}</td>
                  <td class="is-end"><span class="row-actions"><a appButton size="sm" variant="soft" routerLink="/student/quiz/results">{{ t('view') }}</a><button appButton size="sm" variant="outline" type="button" (click)="retake()">{{ t('retake') }}</button></span></td>
                </tr>
              }
            </tbody>
          </table></div>
        } @else { <div class="empty-state"><p>{{ t('empty') }}</p></div> }
      </section>
    </ng-container>
  `,
  styles: `:host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; } .row-actions { gap: 8px; }`,
})
export class QuizHistory {
  private readonly router = inject(Router);
  protected readonly tone = LEVEL_TONE;
  protected readonly levels: Level[] = ['easy', 'medium', 'hard'];
  protected readonly subjects = [...new Set(RUNS.map((r) => r.subject))];
  protected readonly search = signal('');
  protected readonly subject = signal('');
  protected readonly level = signal('');
  protected readonly runs = computed(() => {
    const q = this.search().trim().toLowerCase();
    return RUNS.filter((r) => (!this.subject() || r.subject === this.subject()) && (!this.level() || r.level === this.level()) && (!q || r.title.toLowerCase().includes(q)));
  });
  protected readonly avg = signal(82);
  protected pct(r: Run): number { return Math.round((r.score / r.total) * 100); }
  protected day(r: Run): string {
    if (r.daysAgo === 0) return `${r.hour}`;
    const d = new Date(); d.setDate(d.getDate() - r.daysAgo);
    return `${d.toLocaleDateString(undefined, { month: 'short', day: '2-digit' })}, ${r.hour}`;
  }
  protected retake(): void { void this.router.navigateByUrl('/student/quiz'); }
}
