import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { bandFor, GRADE_SCALE, TIER_TONE } from '@core/data/grading';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { StatCard } from '@shared/components/stat-card/stat-card';

/** Stitch: "Student Grading System": how marks, mastery tiers and GPA are calculated. */
@Component({
  selector: 'app-student-grading-system',
  imports: [Button, DecimalPipe, Icon, ProgressBar, RouterLink, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('student')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'student.grading'">
      <header class="cp-head">
        <div>
          <h1 class="page-intro__title">{{ t('title') }}</h1>
          <p class="page-intro__text">{{ t('subtitle') }}</p>
        </div>
        <a appButton routerLink="/student/quiz"><app-icon name="play" [size]="18" />{{ t('startQuiz') }}</a>
      </header>

      <section class="cp-kpis" [attr.aria-label]="t('kpis')">
        <app-stat-card icon="graduation" tone="primary" [label]="t('gpa')" [value]="gpa.toFixed(2)" [trend]="t('gpaTrend')" />
        <app-stat-card icon="check-circle" tone="success" [label]="t('mastery')" [value]="overall + '%'" [trend]="t('masteryNote')" />
        <app-stat-card icon="file" tone="warning" [label]="t('graded')" [value]="48" [unit]="t('acrossSubjects', { count: subjects.length })" />
      </section>

      <div class="cp-split" style="--cp-side: 440px">
        <section class="card cp-card" aria-labelledby="gr-sub">
          <div class="card__header">
            <div>
              <h2 class="card__title" id="gr-sub">{{ t('breakdown') }}</h2>
              <p class="card__subtitle">{{ t('breakdownText') }}</p>
            </div>
            <span class="chip">{{ t('term', { n: 2 }) }}</span>
          </div>
          @for (s of subjects; track s.name) {
            <div class="subject">
              <div class="cp-row">
                <span class="cp-title cp-row__main">{{ s.name }}</span>
                <span class="subject__score">{{ s.score }}%</span>
                <span class="chip" [class]="'tone-' + s.tone">{{ s.grade }}</span>
              </div>
              <app-progress-bar [value]="s.score" [tone]="s.tone" [label]="s.name" />
            </div>
          }
          <div class="weights">
            <p class="cp-row"><span class="cp-label cp-row__main">{{ t('weights') }}</span><span class="cp-meta">{{ t('weightsTotal') }}</span></p>
            <div class="weights__bar" aria-hidden="true">
              @for (w of weights; track w.key) {
                <span [style.flex-grow]="w.value" [class]="'tone-' + w.tone"></span>
              }
            </div>
            <ul class="weights__list">
              @for (w of weights; track w.key) {
                <li [class]="'tone-' + w.tone">
                  <span class="dot"></span>
                  <span class="cp-title">{{ t('weight.' + w.key) }}</span>
                  <span class="cp-meta">{{ t('weightValue', { value: w.value }) }}</span>
                </li>
              }
            </ul>
          </div>
        </section>

        <section class="card cp-card" aria-labelledby="gr-scale">
          <div>
            <h2 class="card__title" id="gr-scale">{{ t('scale') }}</h2>
            <p class="card__subtitle">{{ t('scaleText') }}</p>
          </div>
          <table class="scale">
            <thead>
              <tr>
                <th scope="col">{{ t('cols.grade') }}</th>
                <th scope="col">{{ t('cols.range') }}</th>
                <th scope="col">{{ t('cols.points') }}</th>
                <th scope="col" class="is-end">{{ t('cols.tier') }}</th>
              </tr>
            </thead>
            <tbody>
              @for (b of scale; track b.grade) {
                <tr [class.is-current]="b.grade === current.grade" [class.is-low]="b.tier === 'review'">
                  <th scope="row">{{ b.tier === 'review' ? t('needsAttention') : b.grade }}</th>
                  <td>{{ b.tier === 'review' ? '<' + (b.max + 1) : b.min + '–' + b.max }}%</td>
                  <td>{{ b.points | number: '1.2-2' }}</td>
                  <td class="is-end"><span class="chip" [class]="'tone-' + tone[b.tier]">{{ t('tier.' + b.tier) }}</span></td>
                </tr>
              }
            </tbody>
          </table>
          <p class="note"><app-icon name="info" [size]="18" />{{ t('note', { score: overall, grade: current.grade, tier: t('tier.' + current.tier), next: 'A' }) }}</p>
        </section>
      </div>
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .subject { display: flex; flex-direction: column; gap: 8px; padding: 14px 16px; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-lg); }
    .subject__score { @include mx.type(lg, bold); color: var(--color-text); }
    .weights { display: flex; flex-direction: column; gap: 10px; padding-top: 16px; border-top: 1px solid var(--color-border-subtle); }
    .weights__bar { display: flex; gap: 2px; height: 10px; overflow: hidden; border-radius: var(--radius-pill); span { background: var(--tone); } }
    .weights__list { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none;
      li { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; padding: 10px 12px; border-radius: var(--radius-md); background: var(--color-surface-muted); }
      .cp-meta { flex-basis: 100%; padding-inline-start: 18px; } }
    .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--tone); }
    .scale { width: 100%; border-collapse: collapse; text-align: start;
      th, td { @include mx.type(sm); padding: 12px 10px; text-align: start; border-top: 1px solid var(--color-border-subtle); color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
      thead th { @include mx.type(xs, semibold); border-top: 0; color: var(--color-text-muted); }
      tbody th { font-weight: var(--weight-semibold); color: var(--color-text); }
      .is-end { text-align: end; }
      .is-current > * { background: var(--color-primary-wash); color: var(--color-primary); }
      .is-low > :first-child, .is-low > :nth-child(3) { color: var(--color-danger); } }
    .note { @include mx.type(sm); display: flex; gap: 10px; padding: 14px 16px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface-muted); color: var(--color-text-secondary); }
  `,
})
export class GradingSystem {
  protected readonly scale = GRADE_SCALE;
  protected readonly tone = TIER_TONE;
  protected readonly subjects = [
    { name: 'Biology', score: 88 },
    { name: 'Chemistry', score: 84 },
    { name: 'Mathematics', score: 79 },
    { name: 'Physics', score: 76 },
  ].map((s) => ({ ...s, grade: bandFor(s.score).grade, tone: TIER_TONE[bandFor(s.score).tier] }));
  protected readonly weights = [
    { key: 'quizzes', value: 60, tone: 'primary' },
    { key: 'review', value: 20, tone: 'success' },
    { key: 'weak', value: 20, tone: 'warning' },
  ];
  protected readonly overall = 82;
  protected readonly current = bandFor(this.overall);
  protected readonly gpa = this.current.points;
}
