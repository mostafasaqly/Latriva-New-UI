import { ChangeDetectionStrategy, Component } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { LineChart } from '@shared/components/line-chart/line-chart';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { StatCard } from '@shared/components/stat-card/stat-card';

const SERVICES = [
  { key: 'api', status: 'ok', latency: 120, uptime: '99.98%' }, { key: 'ai', status: 'degraded', latency: 1800, uptime: '99.40%' },
  { key: 'db', status: 'ok', latency: 8, uptime: '99.99%' }, { key: 'mail', status: 'ok', latency: 340, uptime: '99.90%' }, { key: 'storage', status: 'ok', latency: 45, uptime: '99.95%' },
];
const LAT = [{ label: '10:00', value: 110 }, { label: '10:10', value: 130 }, { label: '10:20', value: 118 }, { label: '10:30', value: 180 }, { label: '10:40', value: 125 }, { label: '10:50', value: 120 }];

/** Stitch: "System Health": service status, latency and resource load. */
@Component({
  selector: 'app-admin-system-health',
  imports: [LineChart, ProgressBar, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.health'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <section class="cp-kpis">
        <app-stat-card icon="check-circle" tone="success" [label]="t('uptime')" value="99.9" unit="%" />
        <app-stat-card icon="bolt" tone="primary" [label]="t('latency')" value="120" unit="ms" />
        <app-stat-card icon="alert" tone="warning" [label]="t('errors')" value="0.4" unit="%" />
        <app-stat-card icon="users" tone="neutral" [label]="t('sessions')" value="1,284" />
      </section>
      <div class="cp-split" style="--cp-side: 400px">
        <section class="card cp-card"><h2 class="card__title">{{ t('services') }}</h2>
          <ul class="cp-stack list">@for (s of services; track s.key) { <li class="cp-row"><span class="dot" [class]="'tone-' + (s.status === 'ok' ? 'success' : 'warning')"></span><span class="cp-title cp-row__main">{{ t('names.' + s.key) }}</span><span class="cp-meta">{{ s.latency }} ms · {{ s.uptime }}</span><span class="chip" [class]="'tone-' + (s.status === 'ok' ? 'success' : 'warning')">{{ t('status.' + s.status) }}</span></li> }</ul></section>
        <div class="cp-stack">
          <section class="card cp-card"><h2 class="card__title">{{ t('latencyChart') }}</h2><app-line-chart [data]="lat" [min]="0" [max]="200" [ticks]="[0, 100, 200]" [ariaLabel]="t('latencyChart')" /></section>
          <section class="card cp-card"><h2 class="card__title">{{ t('resources') }}</h2>
            <div><p class="cp-row"><span class="cp-muted cp-row__main">{{ t('cpu') }}</span><strong>38%</strong></p><app-progress-bar [value]="38" [label]="t('cpu')" /></div>
            <div><p class="cp-row"><span class="cp-muted cp-row__main">{{ t('memory') }}</span><strong>64%</strong></p><app-progress-bar [value]="64" tone="warning" [label]="t('memory')" /></div>
            <div><p class="cp-row"><span class="cp-muted cp-row__main">{{ t('disk') }}</span><strong>41%</strong></p><app-progress-bar [value]="41" [label]="t('disk')" /></div></section>
        </div>
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; gap: 12px; } .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--tone); }
  `,
})
export class SystemHealth { protected readonly services = SERVICES; protected readonly lat = LAT; }
