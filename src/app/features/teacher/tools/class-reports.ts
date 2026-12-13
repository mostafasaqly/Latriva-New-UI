import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { LineChart } from '@shared/components/line-chart/line-chart';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { Select, SelectOption } from '@shared/components/select/select';
import { StatCard } from '@shared/components/stat-card/stat-card';

const CHAPTERS = [
  { n: 1, name: 'Cell Biology & Organelles', pct: 91 },
  { n: 2, name: 'Atomic Structure & Bonding', pct: 84 },
  { n: 3, name: 'Newton’s Laws of Motion', pct: 78 },
  { n: 4, name: 'Chemical Stoichiometry', pct: 64 },
  { n: 5, name: 'Thermodynamics & Energy', pct: 58 },
];
const STUDENTS = [
  { name: 'Layla Al-Mansoor', seen: '2 hours', acc: 96, done: 12, weak: 'Ch 5 · Thermodynamics (88%)', good: true },
  { name: 'Omar Hassan', seen: '1 day', acc: 93, done: 12, weak: 'Ch 4 · Stoichiometry (84%)', good: true },
  { name: 'Zaid Khalid', seen: '6 days', acc: 54, done: 7, weak: 'Ch 5 · Thermodynamics (41%)', good: false },
  { name: 'Noor Al-Sabah', seen: '3 days', acc: 61, done: 9, weak: 'Ch 4 · Stoichiometry (49%)', good: false },
];
const tone = (p: number) => (p >= 85 ? 'success' : p >= 70 ? 'primary' : p >= 60 ? 'warning' : 'danger');

/** Stitch: "Teacher Class Reports": class KPIs, six-week progress, chapter mastery and who needs attention. */
@Component({
  selector: 'app-teacher-class-reports',
  imports: [Avatar, Button, Icon, LineChart, ProgressBar, RouterLink, Select, SelectOption, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('teacher')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'teacher.reports'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions">
          <app-select [label]="t('class')" [value]="cls()" (valueChange)="cls.set($event)"><app-option value="A">Grade 10 · Science A</app-option><app-option value="B">Grade 10 · Science B</app-option></app-select>
          <app-select [label]="t('range')" [value]="range()" (valueChange)="range.set($event)"><app-option value="7">{{ t('days', { count: 7 }) }}</app-option><app-option value="30">{{ t('days', { count: 30 }) }}</app-option><app-option value="90">{{ t('days', { count: 90 }) }}</app-option></app-select>
          <button appButton type="button" (click)="print()"><app-icon name="download" [size]="18" />{{ t('pdf') }}</button>
        </div>
      </header>

      <section class="cp-kpis">
        <app-stat-card icon="target" tone="primary" [label]="t('accuracy')" [value]="'81%'" [trend]="t('accuracyTrend', { pct: 4.2 })" />
        <app-stat-card icon="check-circle" tone="success" [label]="t('completion')" [value]="'92%'" [trend]="t('completionNote', { done: 11, total: 12 })" />
        <app-stat-card icon="clock" tone="warning" [label]="t('studyTime')" [value]="'4h 15m'" [trend]="t('studyNote')" />
        <app-stat-card icon="users" tone="primary" [label]="t('active')" [value]="'26/28'" [trend]="t('inactive', { count: 2 })" />
      </section>

      <div class="cp-grid" style="--cp-cols: 2">
        <section class="card cp-card">
          <div class="card__header"><div><h2 class="card__title">{{ t('progress') }}</h2><p class="card__subtitle">{{ t('progressText') }}</p></div><span class="chip tone-primary">Science A</span></div>
          <app-line-chart [data]="trend" [ariaLabel]="t('progress')" [min]="60" [max]="100" [ticks]="[60, 70, 80, 90, 100]" />
        </section>
        <section class="card cp-card">
          <div class="card__header"><div><h2 class="card__title">{{ t('mastery') }}</h2><p class="card__subtitle">{{ t('masteryText') }}</p></div><a class="card__link" routerLink="/teacher/weak-chapters">{{ t('viewWeak') }}</a></div>
          @for (c of chapters; track c.n) {
            <div class="ch"><p class="cp-row"><span class="cp-title cp-row__main">{{ t('chapter', { n: c.n }) }} · {{ c.name }}</span><span class="pct" [class]="'tone-' + tone(c.pct)">{{ c.pct }}%</span></p><app-progress-bar [value]="c.pct" [tone]="tone(c.pct)" [label]="c.name" /></div>
          }
        </section>
      </div>

      <section class="card table-card">
        <div class="head"><div><h2 class="card__title">{{ t('attention') }}</h2><p class="card__subtitle">{{ t('attentionText') }}</p></div><span class="chip tone-success">{{ t('top') }}</span><span class="chip tone-danger">{{ t('needs') }}</span></div>
        <div class="table-scroll"><table class="data-table">
          <thead><tr><th scope="col">{{ t('cols.student') }}</th><th scope="col">{{ t('cols.status') }}</th><th scope="col">{{ t('cols.accuracy') }}</th><th scope="col">{{ t('cols.completed') }}</th><th scope="col">{{ t('cols.weakest') }}</th><th scope="col" class="is-end">{{ t('cols.action') }}</th></tr></thead>
          <tbody>
            @for (s of students; track s.name) {
              <tr>
                <td><div class="who"><app-avatar [name]="s.name" [size]="36" [tone]="s.good ? 'success' : 'danger'" /><div><p class="who__name"><bdi>{{ s.name }}</bdi></p><p class="who__meta">{{ t('lastActive', { time: s.seen }) }}</p></div></div></td>
                <td><span class="chip" [class]="s.good ? 'tone-success' : 'tone-danger'"><app-icon [name]="s.good ? 'check-circle' : 'alert'" [size]="14" />{{ s.good ? t('top') : t('needs') }}</span></td>
                <td class="is-strong" [style.color]="s.good ? '' : 'var(--color-danger)'">{{ s.acc }}%</td>
                <td>{{ s.done }} / 12</td><td>{{ s.weak }}</td>
                <td class="is-end"><a class="link" [routerLink]="s.good ? '/teacher/students' : '/teacher/at-risk-students'">{{ s.good ? t('profile') : t('assign') }}</a></td>
              </tr>
            }
          </tbody>
        </table></div>
      </section>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .ch { display: flex; flex-direction: column; gap: 6px; }
    .pct { @include mx.type(sm, bold); color: var(--tone-text); background: none; }
    .head { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 20px 24px; border-bottom: 1px solid var(--color-border-subtle); }
    .head > div { flex: 1; }
  `,
})
export class ClassReports {
  protected readonly tone = tone;
  protected readonly chapters = CHAPTERS;
  protected readonly students = STUDENTS;
  protected readonly cls = signal('A');
  protected readonly range = signal('30');
  protected readonly trend = [{ label: 'Wk 1', value: 72 }, { label: 'Wk 2', value: 74 }, { label: 'Wk 3', value: 73 }, { label: 'Wk 4', value: 77 }, { label: 'Wk 5', value: 79 }, { label: 'Wk 6', value: 81 }];
  protected print(): void { window.print(); }
}
