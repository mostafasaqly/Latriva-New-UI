import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { bandFor, TIER_TONE } from '@core/data/grading';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Segmented } from '@shared/components/segmented/segmented';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { segments } from '@shared/utils/segments';

const KIDS: Record<string, { rows: { subject: string; teacher: string; quiz: number; review: number; trend: number; note: string }[] }> = {
  omar: { rows: [
    { subject: 'Biology', teacher: 'Dr. Nadia Mansour', quiz: 91, review: 94, trend: 4, note: 'Excellent analytical skills in cellular biology and lab reports. A consistent daily review habit keeps him ahead of the curriculum.' },
    { subject: 'Mathematics', teacher: 'Mr. Tariq Al-Zahrani', quiz: 87, review: 90, trend: 2, note: 'Strong problem-solving in quadratic functions. Practising timed quiz sections will push the score into the A+ tier.' },
    { subject: 'Physics', teacher: 'Ms. Hanaa El-Sayed', quiz: 84, review: 86, trend: -2, note: 'Good conceptual grasp of kinematics. Review vector decomposition before the next unit quiz.' },
    { subject: 'Chemistry', teacher: 'Mr. Karim Haddad', quiz: 80, review: 85, trend: 1, note: 'Steady improvement in stoichiometry this month. Active class participation helps his daily review scores.' },
  ] },
  layla: { rows: [
    { subject: 'Science', teacher: 'Ms. Sara Mansour', quiz: 78, review: 80, trend: 3, note: 'Growing confidence in lab work.' },
    { subject: 'Mathematics', teacher: 'Mr. Adam Rafat', quiz: 72, review: 77, trend: 1, note: 'Fractions need more practice.' },
  ] },
};

/** Stitch: "Parent Grades & Report Card": per-subject overall score (quizzes 60%, daily review 40%). */
@Component({
  selector: 'app-parent-report-card',
  imports: [Button, Icon, Segmented, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('parent')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'parent.reportCard'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('year') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button"><app-icon name="download" [size]="18" />{{ t('download') }}</button></div></header>
      <app-segmented [items]="seg(t, 'kids', kidKeys)" [value]="kid()" (valueChange)="kid.set($event)" />
      <section class="cp-kpis">
        <app-stat-card layout="inline" icon="graduation" tone="primary" [label]="t('gpa')" [value]="overallBand().grade" />
        <app-stat-card layout="inline" icon="award" tone="success" [label]="t('mastery')" [value]="overall()" unit="%" />
        <app-stat-card layout="inline" icon="check-circle" tone="warning" [label]="t('graded')" [value]="18" />
      </section>
      <section class="card table-card">
        <div class="cp-row pad"><div class="cp-row__main"><h2 class="card__title">{{ t('breakdown') }}</h2><p class="cp-meta">{{ t('formula') }}</p></div><span class="chip"><app-icon name="calendar" [size]="14" />{{ t('updated') }}</span></div>
        <div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('cols.subject') }}</th><th>{{ t('cols.teacher') }}</th><th>{{ t('cols.quiz') }}</th><th>{{ t('cols.review') }}</th><th>{{ t('cols.overall') }}</th><th>{{ t('cols.grade') }}</th><th>{{ t('cols.tier') }}</th><th>{{ t('cols.trend') }}</th></tr></thead>
          <tbody>@for (r of rows(); track r.subject) {
            <tr><td><strong>{{ r.subject }}</strong></td><td>{{ r.teacher }}</td><td>{{ r.quiz }}%</td><td>{{ r.review }}%</td><td><strong>{{ score(r) }}%</strong></td>
              <td><span class="chip" [class]="'tone-' + tone(r)">{{ band(r).grade }}</span></td><td><span class="chip" [class]="'tone-' + tone(r)">{{ t('tiers.' + band(r).tier) }}</span></td>
              <td [class]="r.trend >= 0 ? 'up' : 'down'"><app-icon [name]="r.trend >= 0 ? 'trending-up' : 'activity'" [size]="14" /> {{ r.trend > 0 ? '+' : '' }}{{ r.trend }}%</td></tr>
          }</tbody></table></div>
      </section>
      <section class="card cp-card"><div><h2 class="card__title">{{ t('comments') }}</h2><p class="cp-meta">{{ t('commentsText') }}</p></div>
        <ul class="cp-grid list" style="--cp-cols: 2">@for (r of rows(); track r.subject) { <li class="note"><p class="cp-row"><strong class="cp-row__main">{{ r.subject }} · {{ r.teacher }}</strong><span class="chip" [class]="'tone-' + tone(r)">{{ band(r).grade }}</span></p><p class="cp-muted">{{ r.note }}</p></li> }</ul>
      </section>
    </ng-container>
  `,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .pad { padding: 20px; } .list { margin: 0; padding: 0; list-style: none; }
    .note { display: flex; flex-direction: column; gap: 8px; padding: 16px; border: 1px solid var(--color-border-subtle); border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .up { color: var(--color-success-strong); } .down { color: var(--color-danger-strong); }
  `,
})
export class ParentReportCard {
  protected readonly seg = segments;
  protected readonly kidKeys = Object.keys(KIDS);
  protected readonly kid = signal('omar');
  protected readonly rows = computed(() => KIDS[this.kid()].rows);
  protected score(r: { quiz: number; review: number }): number { return Math.round(r.quiz * 0.6 + r.review * 0.4); }
  protected band(r: { quiz: number; review: number }) { return bandFor(this.score(r)); }
  protected tone(r: { quiz: number; review: number }) { return TIER_TONE[this.band(r).tier]; }
  protected readonly overall = computed(() => Math.round(this.rows().reduce((n, r) => n + this.score(r), 0) / this.rows().length));
  protected readonly overallBand = computed(() => bandFor(this.overall()));
}
