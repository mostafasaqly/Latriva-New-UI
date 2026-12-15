import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { StatCard } from '@shared/components/stat-card/stat-card';

interface Service { key: string; icon: IconName; ms: number }
interface Queue { key: string; icon: IconName; workers: number; depth: number }
const SERVICES: Service[] = [
  { key: 'web', icon: 'shield', ms: 42 }, { key: 'ai', icon: 'sparkle', ms: 310 }, { key: 'pdf', icon: 'file', ms: 180 },
  { key: 'quiz', icon: 'target', ms: 65 }, { key: 'pay', icon: 'card', ms: 95 }, { key: 'mail', icon: 'mail', ms: 54 },
];
const QUEUES: Queue[] = [
  { key: 'ocr', icon: 'layers', workers: 12, depth: 14 }, { key: 'embed', icon: 'stack', workers: 8, depth: 6 }, { key: 'notify', icon: 'bell', workers: 6, depth: 2 },
];

/** Stitch: "System Health": status pill + refresh, KPIs, core services, background job queues, recent incidents. */
@Component({
  selector: 'app-admin-system-health',
  imports: [Button, Icon, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.health'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions">
          <span class="ok-pill"><span class="dot"></span>{{ t('allOk') }}</span>
          <button appButton variant="outline" type="button" (click)="refresh()"><app-icon name="activity" [size]="18" [class.spin]="spinning()" />{{ t('refresh') }}</button>
        </div>
      </header>

      <section class="cp-kpis kpis" [attr.aria-label]="t('kpiLabel')">
        <app-stat-card icon="shield" tone="success" [label]="t('uptime')" value="99.98%" [trend]="t('sla')" />
        <app-stat-card icon="bolt" tone="primary" [label]="t('latency')" value="118ms" trend="P95: 210ms" />
        <app-stat-card icon="check-circle" tone="success" [label]="t('errors')" value="0.04%" [trend]="t('last24')" />
        <app-stat-card icon="globe" tone="primary" [label]="t('sockets')" value="2,410" [trend]="t('live')" />
      </section>

      <section class="block">
        <div class="block__head"><h2 class="card__title">{{ t('services') }}</h2><span class="cp-meta">{{ t('checked', { when: checked() ?? t('justNow') }) }}</span></div>
        <div class="svc-grid">
          @for (s of services; track s.key) {
            <article class="card svc">
              <div class="svc__top">
                <div class="svc__id"><span class="icon-tile tone-primary"><app-icon [name]="s.icon" [size]="20" /></span><div><h3 class="svc__name">{{ t('svc.' + s.key) }}</h3><p class="cp-meta">{{ t('svc.' + s.key + 'Text') }}</p></div></div>
                <span class="chip tone-success"><span class="dot dot--sm"></span>{{ t('operational') }}</span>
              </div>
              <div class="svc__foot"><span class="cp-meta">{{ t('responseLatency') }}</span><strong>{{ s.ms }}ms</strong></div>
            </article>
          }
        </div>
      </section>

      <div class="bottom">
        <section class="card cp-card">
          <div class="block__head"><div><h2 class="card__title">{{ t('queues') }}</h2><p class="cp-meta">{{ t('queuesText') }}</p></div><span class="chip tone-primary">{{ t('pools', { n: 4 }) }}</span></div>
          <div class="qs">
            @for (q of queues; track q.key) {
              <div class="q"><div class="q__id"><app-icon class="accent" [name]="q.icon" [size]="20" /><div><div class="q__name">{{ t('queue.' + q.key) }}</div><div class="cp-meta">{{ t('workers', { n: q.workers }) }}</div></div></div>
                <div class="q__side"><span class="cp-meta">{{ t('depth') }} <strong>{{ q.depth }}</strong></span><span class="chip tone-success">{{ t('healthy') }}</span></div></div>
            }
          </div>
        </section>
        <section class="card cp-card">
          <div class="block__head"><div><h2 class="card__title">{{ t('incidents') }}</h2><p class="cp-meta">{{ t('incidentsText') }}</p></div><span class="chip tone-success">{{ t('activeIncidents', { n: 0 }) }}</span></div>
          <div class="none"><span class="none__ic"><app-icon name="check-circle" [size]="24" /></span><h3 class="svc__name">{{ t('activeIncidents', { n: 0 }) }}</h3><p class="cp-meta">{{ t('noIncidents') }}</p></div>
          <div class="last"><span class="cp-meta">{{ t('lastResolved') }}</span><strong>{{ t('lastResolvedValue') }}</strong></div>
        </section>
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; @container page (width < 1100px) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; } @container page (width < 560px) { grid-template-columns: 1fr; } }
    .ok-pill { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px; border: 1px solid var(--color-success-border, #a7f3d0); border-radius: 99px; background: var(--color-success-soft, #ecfdf5); color: var(--color-success-strong, #047857); font-size: 14px; font-weight: 600; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--color-success); animation: pulse 2s ease-in-out infinite; }
    .dot--sm { width: 6px; height: 6px; animation: none; }
    @keyframes pulse { 50% { opacity: .4; } }
    @media (prefers-reduced-motion: reduce) { .dot { animation: none; } .spin { transition: none !important; } }
    .spin { transform: rotate(180deg); }
    app-icon { transition: transform .45s; }
    .block { display: flex; flex-direction: column; gap: 16px; }
    .block__head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; }
    .svc-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; @container page (width < 1100px) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; } @container page (width < 640px) { grid-template-columns: 1fr; } }
    .svc { gap: 16px; padding: 20px; }
    .svc__top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
    .svc__id { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .svc__name { font-size: 16px; font-weight: 600; color: var(--color-text); margin: 0; }
    .svc__foot { display: flex; align-items: center; justify-content: space-between; padding-top: 12px; border-top: 1px solid var(--color-border); font-size: 12px; strong { color: var(--color-text); } }
    .bottom { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 24px; @container page (width < 1000px) { grid-template-columns: minmax(0, 1fr); } }
    .qs { display: flex; flex-direction: column; gap: 12px; }
    .q { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 14px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface-muted); }
    .q__id { display: flex; align-items: center; gap: 12px; } .accent { color: var(--color-primary); }
    .q__name { font-size: 14px; font-weight: 500; color: var(--color-text); }
    .q__side { display: flex; align-items: center; gap: 12px; font-size: 12px; strong { color: var(--color-text); } }
    .none { display: flex; flex: 1; flex-direction: column; align-items: center; justify-content: center; padding: 32px 16px; border: 1px dashed var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface-muted); text-align: center; gap: 4px; }
    .none__ic { display: grid; place-items: center; width: 48px; height: 48px; margin-bottom: 8px; border-radius: 50%; background: var(--color-success-soft, #ecfdf5); color: var(--color-success); }
    .last { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-top: 12px; border-top: 1px solid var(--color-border); font-size: 12px; strong { font-weight: 500; color: var(--color-text); } }
    p { margin: 2px 0 0; }
  `,
})
export class SystemHealth {
  private readonly transloco = inject(TranslocoService);
  protected readonly services = SERVICES; protected readonly queues = QUEUES;
  protected readonly spinning = signal(false);
  protected readonly checked = signal<string | null>(null);

  protected refresh(): void {
    this.spinning.set(true);
    setTimeout(() => {
      this.spinning.set(false);
      this.checked.set(new Date().toLocaleTimeString(this.transloco.getActiveLang(), { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 450);
  }
}
