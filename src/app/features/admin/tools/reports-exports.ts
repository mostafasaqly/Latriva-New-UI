import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';

const REPORTS: { key: string; icon: IconName; tone: string }[] = [
  { key: 'users', icon: 'users', tone: 'primary' }, { key: 'revenue', icon: 'dollar', tone: 'success' }, { key: 'engagement', icon: 'activity', tone: 'warning' },
  { key: 'learning', icon: 'chart', tone: 'violet' }, { key: 'ai', icon: 'sparkle', tone: 'accent' }, { key: 'tickets', icon: 'help-circle', tone: 'neutral' },
];

/** Stitch: "Reports & Exports": pick a report and a format, generate it, and see recent exports. */
@Component({
  selector: 'app-admin-reports',
  imports: [Button, Icon, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.exports'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <ul class="cp-grid list" style="--cp-cols: 3">
        @for (r of reports; track r.key) {
          <li class="card cp-card"><span class="icon-tile" [class]="'tone-' + r.tone"><app-icon [name]="r.icon" [size]="20" /></span><h2 class="card__title">{{ t('reports.' + r.key) }}</h2><p class="cp-muted">{{ t('reports.' + r.key + 'Text') }}</p>
            <div class="cp-row"><button appButton variant="soft" size="sm" type="button" (click)="run(r.key, 'csv')">CSV</button><button appButton variant="soft" size="sm" type="button" (click)="run(r.key, 'pdf')">PDF</button></div></li>
        }
      </ul>
      <section class="card table-card"><div class="pad"><h2 class="card__title">{{ t('recent') }}</h2></div><div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('cols.report') }}</th><th>{{ t('cols.format') }}</th><th>{{ t('cols.when') }}</th></tr></thead><tbody>
        @for (h of history(); track h.id) { <tr><td>{{ t('reports.' + h.key) }}</td><td><span class="chip">{{ h.format.toUpperCase() }}</span></td><td>{{ h.when }}</td></tr> } @empty { <tr><td colspan="3" class="empty-state">{{ t('empty') }}</td></tr> }</tbody></table></div></section>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; } .pad { padding: 20px 20px 0; }
  `,
})
export class ReportsExports {
  protected readonly reports = REPORTS;
  protected readonly history = signal<{ id: number; key: string; format: string; when: string }[]>([{ id: 1, key: 'revenue', format: 'pdf', when: '2026-12-10 09:00' }]);
  protected run(key: string, format: string): void { this.history.update((l) => [{ id: Date.now(), key, format, when: new Date().toISOString().slice(0, 16).replace('T', ' ') }, ...l]); }
}
