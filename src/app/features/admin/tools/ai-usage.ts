import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { BarChart, BarDatum } from '@shared/components/bar-chart/bar-chart';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { ToastService } from '@shared/components/toast/toast.service';

const DAILY = [
  { day: 1, spend: 112, tokens: 4.1 }, { day: 2, spend: 128, tokens: 4.6 }, { day: 3, spend: 119, tokens: 4.3 }, { day: 4, spend: 142, tokens: 5.2 },
  { day: 5, spend: 158, tokens: 5.8 }, { day: 6, spend: 104, tokens: 3.8 }, { day: 7, spend: 96, tokens: 3.5 }, { day: 8, spend: 135, tokens: 4.9 },
  { day: 9, spend: 149, tokens: 5.4 }, { day: 10, spend: 164, tokens: 6.0 }, { day: 11, spend: 152, tokens: 5.5 }, { day: 12, spend: 171, tokens: 6.2 },
  { day: 13, spend: 138, tokens: 5.0 }, { day: 14, spend: 162, tokens: 5.9 },
];
const FEATURES = [
  { key: 'chat', pct: 48, color: 'var(--color-primary)' }, { key: 'quiz', pct: 31, color: 'var(--color-primary-strong, #3730a3)' },
  { key: 'review', pct: 14, color: 'var(--color-success)' }, { key: 'flash', pct: 7, color: 'var(--color-warning, #f59e0b)' },
];
const ROWS = [
  { plan: 'pro', model: 'GPT-4o', tone: 'primary', requests: 1482300, tokens: 64.2, cost: 2140.5 },
  { plan: 'school', model: 'Gemini Flash', tone: 'success', requests: 2910450, tokens: 51.8, cost: 1124.8 },
  { plan: 'free', model: 'Embeddings', tone: 'neutral', requests: 4120800, tokens: 26.6, cost: 576.7 },
];
/** Share of the 30-day figures shown for each range. */
const FACTOR: Record<string, number> = { '30d': 1, '14d': 0.47, '7d': 0.24, quarter: 3 };
const DAYS: Record<string, number> = { '30d': 14, '14d': 14, '7d': 7, quarter: 14 };
const RANGES = ['30d', '14d', '7d', 'quarter'];

/** Stitch: "AI Usage & Costs": range + export, KPIs, daily spend bars (in $), cost by feature, usage by plan tier and model. */
@Component({
  selector: 'app-admin-ai-usage',
  imports: [BarChart, Button, Icon, Select, SelectOption, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.aiUsage'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions">
          <div class="range"><app-select [attr.aria-label]="t('range')" [value]="range()" (valueChange)="range.set($event)">@for (r of ranges; track r) { <app-option [value]="r">{{ t('ranges.' + r) }}</app-option> }</app-select></div>
          <button appButton type="button" (click)="exportReport()"><app-icon name="download" [size]="18" />{{ t('export') }}</button>
        </div>
      </header>

      <section class="cp-kpis kpis" [attr.aria-label]="t('kpiLabel')">
        <app-stat-card icon="dollar" tone="primary" [label]="t('spend')" [value]="money(spend())" trend="+8.4%" />
        <app-stat-card icon="bolt" tone="primary" [label]="t('tokens')" [value]="tokens()" [trend]="t('inOut')" />
        <app-stat-card icon="user" tone="primary" [label]="t('perStudent')" [value]="'$' + perStudent()" [trend]="t('active', { n: '9,851' })" />
        <app-stat-card icon="check-circle" tone="success" [label]="t('cache')" value="68%" [trend]="t('optimal')" />
      </section>

      <div class="charts">
        <section class="card cp-card">
          <div class="head"><div><h2 class="card__title">{{ t('daily') }}</h2><p class="cp-meta">{{ t('dailyText') }}</p></div>
            <div class="legend"><span><i class="sw sw--p"></i>{{ t('legendSpend') }}</span><span><i class="sw sw--t"></i>{{ t('legendTokens') }}</span></div></div>
          <app-bar-chart [data]="bars()" [highlight]="bars().length - 1" [ariaLabel]="t('daily')" />
        </section>
        <section class="card cp-card">
          <div><h2 class="card__title">{{ t('byFeature') }}</h2><p class="cp-meta">{{ t('byFeatureText', { total: money(spend()) }) }}</p></div>
          <div class="feats">
            @for (f of features; track f.key) {
              <div class="feat"><div class="feat__row"><span>{{ t('features.' + f.key) }}</span><strong>{{ f.pct }}% <span class="cp-meta">— {{ money(spend() * f.pct / 100) }}</span></strong></div>
                <div class="track" role="img" [attr.aria-label]="t('features.' + f.key) + ' ' + f.pct + '%'"><div class="fill" [style.width.%]="f.pct" [style.background]="f.color"></div></div></div>
            }
          </div>
        </section>
      </div>

      <section class="card table-card">
        <div class="thead"><div><h2 class="card__title">{{ t('table.title') }}</h2><p class="cp-meta">{{ t('table.text') }}</p></div><span class="chip tone-primary"><app-icon name="sparkle" [size]="15" />{{ t('table.models', { n: rows().length }) }}</span></div>
        <div class="table-scroll"><table class="data-table"><thead><tr>
          <th>{{ t('table.plan') }}</th><th>{{ t('table.model') }}</th><th class="is-end">{{ t('table.requests') }}</th><th class="is-end">{{ t('table.tokens') }}</th><th class="is-end">{{ t('table.cost') }}</th>
        </tr></thead><tbody>
          @for (r of rows(); track r.plan) {
            <tr><td class="is-strong">{{ t('plans.' + r.plan) }}</td><td><span class="chip" [class]="'chip tone-' + r.tone">{{ r.model }}</span></td><td class="is-end cp-meta">{{ r.requests.toLocaleString() }}</td><td class="is-end cp-meta">{{ r.tokens }}M</td><td class="is-end is-strong">{{ money(r.cost, true) }}</td></tr>
          }
        </tbody></table></div>
      </section>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .range { min-width: 160px; --select-padding-block: 9px; }
    .kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; @container page (width < 1100px) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; } @container page (width < 560px) { grid-template-columns: 1fr; } }
    .charts { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 24px; @container page (width < 1000px) { grid-template-columns: minmax(0, 1fr); } }
    .head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 8px; }
    .legend { display: flex; gap: 16px; font-size: 12px; color: var(--color-text-muted); span { display: inline-flex; align-items: center; gap: 6px; } }
    .sw { width: 10px; height: 10px; border-radius: 2px; background: var(--color-primary); } .sw--t { border-radius: 50%; background: var(--color-success); }
    .feats { display: flex; flex-direction: column; gap: 20px; }
    .feat { display: flex; flex-direction: column; gap: 8px; }
    .feat__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 14px; color: var(--color-text); strong { font-weight: 600; } .cp-meta { font-weight: 400; } }
    .track { height: 10px; border-radius: 99px; background: var(--color-surface-sunken); overflow: hidden; }
    .fill { height: 100%; border-radius: 99px; }
    .thead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 20px 24px; border-bottom: 1px solid var(--color-border); }
    p { margin: 2px 0 0; }
  `,
})
export class AiUsage {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly ranges = RANGES; protected readonly features = FEATURES;
  protected readonly range = signal('30d');
  private readonly factor = computed(() => FACTOR[this.range()]);
  protected readonly spend = computed(() => 3842 * this.factor());
  protected readonly tokens = computed(() => `${(142.6 * this.factor()).toFixed(1)}M`);
  protected readonly perStudent = computed(() => (0.39 * this.factor()).toFixed(2));
  protected readonly bars = computed<BarDatum[]>(() => DAILY.slice(-DAYS[this.range()]).map((d) => ({ label: `D${d.day}`, value: d.spend, display: `$${d.spend}` })));
  protected readonly rows = computed(() => ROWS.map((r) => ({ ...r, requests: Math.round(r.requests * this.factor()), tokens: +(r.tokens * this.factor()).toFixed(1), cost: r.cost * this.factor() })));

  protected money(n: number, cents = false): string { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }); }
  protected exportReport(): void {
    const rows = this.rows().map((r) => [r.plan, r.model, r.requests, r.tokens + 'M', r.cost.toFixed(2)].join(','));
    const url = URL.createObjectURL(new Blob([['plan,model,requests,tokens,cost', ...rows].join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'ai-usage.csv'; a.click(); URL.revokeObjectURL(url);
    this.toast.show(this.transloco.translate('admin.aiUsage.exported'));
  }
}
