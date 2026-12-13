import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Pagination } from '@shared/components/pagination/pagination';
import { Select, SelectOption } from '@shared/components/select/select';

interface Entry { who: string; role: string; action: string; target: string; ip: string; when: string; kind: string }
const DATA: Entry[] = [
  { who: 'Admin Layla', role: 'admin', action: 'update', target: 'Plan: Premium', ip: '41.32.10.5', when: '2026-12-13 10:42', kind: 'plans' },
  { who: 'Admin Karim', role: 'admin', action: 'delete', target: 'User #4821', ip: '41.32.10.9', when: '2026-12-13 09:15', kind: 'users' },
  { who: 'Admin Layla', role: 'admin', action: 'create', target: 'Coupon WELCOME20', ip: '41.32.10.5', when: '2026-12-12 17:03', kind: 'billing' },
  { who: 'System', role: 'system', action: 'login', target: 'Failed login (3×) for t.ahmed', ip: '102.44.8.71', when: '2026-12-12 14:20', kind: 'security' },
  { who: 'Admin Sami', role: 'admin', action: 'update', target: 'Role: Teacher permissions', ip: '41.32.11.2', when: '2026-12-11 11:48', kind: 'security' },
  { who: 'Admin Karim', role: 'admin', action: 'create', target: 'Book: Physics Fundamentals', ip: '41.32.10.9', when: '2026-12-10 08:30', kind: 'content' },
];
const TONE: Record<string, string> = { create: 'success', update: 'primary', delete: 'danger', login: 'warning' };

/** Stitch: "Audit Log": who changed what and when, filterable. */
@Component({
  selector: 'app-admin-audit-log',
  imports: [Button, Icon, Pagination, Select, SelectOption, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.audit'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton variant="outline" type="button" (click)="exportCsv()"><app-icon name="download" [size]="18" />{{ t('export') }}</button></div></header>
      <div class="filters">
        <div class="search-field filters__field filters__field--wide"><app-icon name="search" [size]="18" /><input class="input" type="search" [placeholder]="t('search')" [attr.aria-label]="t('search')" (input)="q.set($any($event.target).value); page.set(1)" /></div>
        <div class="filters__field"><span class="label" id="au-a">{{ t('action') }}</span><app-select labelledBy="au-a" [value]="action()" (valueChange)="action.set($event); page.set(1)"><app-option value="">{{ t('all') }}</app-option>@for (a of actions; track a) { <app-option [value]="a">{{ t('actions.' + a) }}</app-option> }</app-select></div>
      </div>
      <section class="card table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>{{ t('cols.when') }}</th><th>{{ t('cols.who') }}</th><th>{{ t('cols.action') }}</th><th>{{ t('cols.target') }}</th><th>{{ t('cols.ip') }}</th></tr></thead><tbody>
        @for (e of pageRows(); track $index) { <tr><td>{{ e.when }}</td><td><strong>{{ e.who }}</strong></td><td><span class="chip" [class]="'tone-' + tone[e.action]">{{ t('actions.' + e.action) }}</span></td><td>{{ e.target }}</td><td class="cp-meta">{{ e.ip }}</td></tr> } @empty { <tr><td colspan="5" class="empty-state">{{ t('empty') }}</td></tr> }
      </tbody></table></div><app-pagination [total]="shown().length" [pageSize]="size" [(page)]="page" /></section>
    </ng-container>`,
  styles: ':host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }',
})
export class AuditLog {
  protected readonly tone = TONE; protected readonly actions = ['create', 'update', 'delete', 'login'];
  protected readonly q = signal(''); protected readonly action = signal('');
  protected readonly size = 5; protected readonly page = signal(1);
  protected readonly pageRows = computed(() => this.shown().slice((this.page() - 1) * this.size, this.page() * this.size));
  protected readonly shown = computed(() => { const q = this.q().trim().toLowerCase(); return DATA.filter((e) => (!this.action() || e.action === this.action()) && (!q || (e.who + e.target).toLowerCase().includes(q))); });
  protected exportCsv(): void {
    const url = URL.createObjectURL(new Blob([['when,who,action,target,ip', ...this.shown().map((e) => [e.when, e.who, e.action, e.target, e.ip].join(','))].join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'audit-log.csv'; a.click(); URL.revokeObjectURL(url);
  }
}
