import { ChangeDetectionStrategy, Component } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { LineChart } from '@shared/components/line-chart/line-chart';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { StatCard } from '@shared/components/stat-card/stat-card';

const DAILY = [{ label: 'Mon', value: 1.2 }, { label: 'Tue', value: 1.6 }, { label: 'Wed', value: 1.4 }, { label: 'Thu', value: 2.1 }, { label: 'Fri', value: 1.9 }, { label: 'Sat', value: 1.1 }, { label: 'Sun', value: 0.9 }];
const FEATURES = [{ key: 'chat', pct: 46, cost: 312 }, { key: 'quiz', pct: 28, cost: 188 }, { key: 'review', pct: 18, cost: 121 }, { key: 'explain', pct: 8, cost: 54 }];

/** Stitch: "AI Usage & Costs": spend and requests by feature against the monthly budget. */
@Component({
  selector: 'app-admin-ai-usage',
  imports: [LineChart, ProgressBar, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.aiUsage'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <section class="cp-kpis">
        <app-stat-card icon="dollar" tone="primary" [label]="t('spend')" value="675" unit="USD" trend="+8%" />
        <app-stat-card icon="chat" tone="success" [label]="t('requests')" value="48,210" trend="+12%" />
        <app-stat-card icon="bolt" tone="warning" [label]="t('tokens')" value="21.4M" />
        <app-stat-card icon="clock" tone="neutral" [label]="t('latency')" value="1.8" unit="s" />
      </section>
      <div class="cp-split" style="--cp-side: 380px">
        <section class="card cp-card"><h2 class="card__title">{{ t('daily') }}</h2><app-line-chart [data]="daily" [min]="0" [max]="3" [ticks]="[0, 1, 2, 3]" [ariaLabel]="t('daily')" /></section>
        <section class="cp-stack">
          <div class="card cp-card"><p class="cp-row"><span class="card__title cp-row__main">{{ t('budget') }}</span><strong>$675 / $900</strong></p><app-progress-bar [value]="75" tone="warning" [label]="t('budget')" /></div>
          <div class="card cp-card"><h2 class="card__title">{{ t('byFeature') }}</h2>
            @for (f of features; track f.key) { <div><p class="cp-row"><span class="cp-muted cp-row__main">{{ t('features.' + f.key) }}</span><strong>$&#8203;{{ f.cost }} · {{ f.pct }}%</strong></p><app-progress-bar [value]="f.pct" [label]="t('features.' + f.key)" /></div> }</div>
        </section>
      </div>
    </ng-container>`,
  styles: ':host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }',
})
export class AiUsage { protected readonly daily = DAILY; protected readonly features = FEATURES; }
