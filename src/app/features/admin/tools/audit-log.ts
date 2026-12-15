import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Modal } from '@shared/components/modal/modal';
import { Select, SelectOption } from '@shared/components/select/select';
import { ToastService } from '@shared/components/toast/toast.service';

type Status = 'success' | 'warning' | 'failed';
interface Entry {
  id: string; when: string; hoursAgo: number; who: string; role: string; action: string; type: string;
  target: string; ip: string; status: Status; details: string;
}
const DATA: Entry[] = [
  { id: 'AUD-9041', when: '2026-12-14 14:32:18 UTC', hoursAgo: 3, who: 'Nadia Al-Mansoor', role: 'super', action: 'Updated Grading Policy', type: 'content', target: 'Curriculum: Grade 10 Math', ip: '192.168.14.82', status: 'success', details: 'Modified weighted assessment threshold from 60% to 65% for Term 2.' },
  { id: 'AUD-9040', when: '2026-12-14 13:58:04 UTC', hoursAgo: 4, who: 'Tariq Haddad', role: 'support', action: 'Approved Teacher Link', type: 'role', target: 'Link Request #LR-4821', ip: '10.42.8.119', status: 'success', details: 'Verified educator credentials and linked teacher account to Al-Noor Academy.' },
  { id: 'AUD-9039', when: '2026-12-14 12:41:55 UTC', hoursAgo: 5, who: 'Elena Rostova', role: 'billing', action: 'Issued Refund PAY-10482', type: 'billing', target: 'Invoice #PAY-10482 ($149.00)', ip: '172.16.3.44', status: 'success', details: 'Processed full refund for duplicate annual family subscription charge.' },
  { id: 'AUD-9038', when: '2026-12-14 11:19:02 UTC', hoursAgo: 6, who: 'Nadia Al-Mansoor', role: 'super', action: 'Suspended User #1042', type: 'role', target: 'User #1042 (k.salem@school.edu)', ip: '192.168.14.82', status: 'warning', details: 'Temporary 7-day suspension applied following automated rate-limit violation.' },
  { id: 'AUD-9037', when: '2026-12-14 09:45:31 UTC', hoursAgo: 8, who: 'Omar Farooq', role: 'content', action: 'Published Course Module', type: 'content', target: 'Course: Arabic Literature 201', ip: '10.42.11.205', status: 'success', details: 'Published Unit 4 interactive quizzes and reading comprehension passages.' },
  { id: 'AUD-9036', when: '2026-12-14 08:12:49 UTC', hoursAgo: 9, who: 'Unknown Actor', role: 'super', action: 'Failed Admin Login Attempt', type: 'login', target: 'Admin SSO Gateway', ip: '185.220.101.14', status: 'failed', details: 'Invalid MFA token provided after 3 consecutive attempts. Session blocked.' },
  { id: 'AUD-9035', when: '2026-12-13 19:27:10 UTC', hoursAgo: 30, who: 'Elena Rostova', role: 'billing', action: 'Updated Subscription Tier', type: 'billing', target: 'Org: Horizon International', ip: '172.16.3.44', status: 'success', details: 'Upgraded institutional seat capacity from 250 to 500 students.' },
  { id: 'AUD-9034', when: '2026-12-13 16:04:22 UTC', hoursAgo: 33, who: 'Tariq Haddad', role: 'support', action: 'Admin Portal Login', type: 'login', target: 'Session #SES-7719', ip: '10.42.8.119', status: 'success', details: 'Authenticated via hardware security key.' },
];
const RANGE_HOURS: Record<string, number> = { '24h': 24, '7d': 168, '30d': 720, '90d': 2160 };
const TYPES = ['role', 'content', 'billing', 'login'];
const ROLES = ['super', 'content', 'billing', 'support'];
const STATUS_TONE: Record<Status, string> = { success: 'success', warning: 'warning', failed: 'danger' };

/** Stitch: "Audit Log": filter bar (search, action type, date range, actor role), table with details modal, CSV export. */
@Component({
  selector: 'app-admin-audit-log',
  imports: [Button, Icon, Modal, Select, SelectOption, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.audit'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton variant="outline" type="button" (click)="exportCsv()"><app-icon name="download" [size]="18" />{{ t('export') }}</button></div>
      </header>

      <section class="card filters" [attr.aria-label]="t('search')">
        <div class="search-field filters__field filters__field--wide"><app-icon name="search" [size]="18" /><input class="input" type="search" [placeholder]="t('search')" [attr.aria-label]="t('search')" (input)="q.set($any($event.target).value); page.set(1)" /></div>
        <div class="filters__field"><app-select [attr.aria-label]="t('action')" [value]="type()" (valueChange)="type.set($event); page.set(1)"><app-option value="">{{ t('all') }}</app-option>@for (x of types; track x) { <app-option [value]="x">{{ t('types.' + x) }}</app-option> }</app-select></div>
        <div class="filters__field"><app-select [attr.aria-label]="t('range')" [value]="range()" (valueChange)="range.set($event); page.set(1)">@for (r of ranges; track r) { <app-option [value]="r">{{ t('ranges.' + r) }}</app-option> }</app-select></div>
        <div class="filters__field"><app-select [attr.aria-label]="t('roleFilter')" [value]="role()" (valueChange)="role.set($event); page.set(1)"><app-option value="">{{ t('allRoles') }}</app-option>@for (r of roles; track r) { <app-option [value]="r">{{ t('roles.' + r) }}</app-option> }</app-select></div>
      </section>

      <section class="card table-card">
        <div class="table-scroll"><table class="data-table"><thead><tr>
          <th>{{ t('cols.when') }}</th><th>{{ t('cols.who') }}</th><th>{{ t('cols.action') }}</th><th>{{ t('cols.target') }}</th><th>{{ t('cols.ip') }}</th><th>{{ t('cols.status') }}</th><th class="is-end">{{ t('cols.details') }}</th>
        </tr></thead><tbody>
          @for (e of pageRows(); track e.id) {
            <tr>
              <td class="cp-meta nowrap">{{ e.when }}</td>
              <td><div class="who"><span class="avatar-sm">{{ initials(e.who) }}</span><div><div class="who__name">{{ e.who }}</div><span class="chip chip--sm">{{ t('roles.' + e.role) }}</span></div></div></td>
              <td class="is-strong nowrap">{{ e.action }}</td>
              <td class="nowrap">{{ e.target }}</td>
              <td class="mono nowrap">{{ e.ip }}</td>
              <td><span class="chip" [class]="'chip tone-' + tone[e.status]">{{ t('status.' + e.status) }}</span></td>
              <td class="is-end"><button type="button" class="link" (click)="view(e)">{{ t('viewDetails') }}</button></td>
            </tr>
          }
        </tbody></table></div>
        @if (!shown().length) { <div class="empty-state"><app-icon name="search" [size]="32" /><p class="empty-title">{{ t('emptyTitle') }}</p><p>{{ t('empty') }}</p></div> }
        <footer class="foot">
          <span>{{ shown().length ? t('showing', { from: from(), to: to(), total: shown().length }) : t('none') }}</span>
          <div class="foot__pager" [attr.aria-label]="t('title')">
            <button type="button" class="pg" [disabled]="page() === 1" (click)="page.set(page() - 1)">{{ t('prev') }}</button>
            @for (n of pageNumbers(); track n) { <button type="button" class="pg" [class.is-active]="n === page()" (click)="page.set(n)">{{ n }}</button> }
            <button type="button" class="pg" [disabled]="page() >= pages()" (click)="page.set(page() + 1)">{{ t('next') }}</button>
          </div>
        </footer>
      </section>

      <app-modal [(open)]="modalOpen" [heading]="t('modal.title')" [closeLabel]="t('modal.close')" width="512px">
        @if (selected(); as e) {
          <div class="facts-grid">
            <div><span class="k">{{ t('modal.id') }}</span><strong>{{ e.id }}</strong></div>
            <div><span class="k">{{ t('modal.when') }}</span><strong>{{ e.when }}</strong></div>
            <div><span class="k">{{ t('modal.who') }}</span><strong>{{ e.who }} ({{ t('roles.' + e.role) }})</strong></div>
            <div><span class="k">{{ t('modal.ip') }}</span><span class="mono">{{ e.ip }}</span></div>
          </div>
          <div><span class="k">{{ t('modal.actionTarget') }}</span><p><strong>{{ e.action }}</strong> — <span class="cp-meta">{{ e.target }}</span></p></div>
          <div><span class="k">{{ t('modal.summary') }}</span><p class="cp-meta">{{ e.details }}</p></div>
        }
        <ng-container modalFooter><button appButton type="button" (click)="modalOpen.set(false)">{{ t('modal.done') }}</button></ng-container>
      </app-modal>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .filters { padding: 16px; }
    .filters__field { flex: 1 1 200px; }
    .nowrap { white-space: nowrap; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: var(--color-text-muted); }
    .avatar-sm { display: grid; place-items: center; width: 32px; height: 32px; flex: none; border-radius: 50%; background: var(--color-primary-soft); color: var(--color-primary); font-size: 12px; font-weight: 600; }
    .chip--sm { margin-top: 2px; padding: 1px 8px; font-size: 11px; background: var(--color-surface-sunken); color: var(--color-text-muted); }
    .empty-title { font-weight: 600; color: var(--color-text); }
    .foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 16px; border-top: 1px solid var(--color-border); background: var(--color-surface-muted); font-size: 12px; color: var(--color-text-muted); }
    .foot__pager { display: flex; gap: 6px; }
    .pg { padding: 6px 12px; border: 1px solid var(--color-border); border-radius: var(--radius-input); background: var(--color-surface); color: var(--color-text-secondary); font: inherit; cursor: pointer; &:disabled { color: var(--color-text-subtle); cursor: not-allowed; } &.is-active { border-color: var(--color-primary); background: var(--color-primary); color: #fff; font-weight: 500; } }
    .facts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 14px; border: 1px solid var(--color-border); border-radius: var(--radius-input); background: var(--color-surface-muted); }
    .k { display: block; margin-bottom: 2px; font-size: 11px; font-weight: 600; color: var(--color-text-muted); }
    p { margin: 0; }
  `,
})
export class AuditLog {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly types = TYPES; protected readonly roles = ROLES; protected readonly ranges = Object.keys(RANGE_HOURS);
  protected readonly tone = STATUS_TONE;
  protected readonly q = signal(''); protected readonly type = signal(''); protected readonly role = signal(''); protected readonly range = signal('7d');
  protected readonly size = 8; protected readonly page = signal(1);
  protected readonly selected = signal<Entry | null>(null);
  protected readonly modalOpen = signal(false);

  protected readonly shown = computed(() => {
    const q = this.q().trim().toLowerCase(); const max = RANGE_HOURS[this.range()];
    return DATA.filter((e) => e.hoursAgo <= max && (!this.type() || e.type === this.type()) && (!this.role() || e.role === this.role()) && (!q || (e.who + e.target + e.action).toLowerCase().includes(q)));
  });
  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.shown().length / this.size)));
  protected readonly pageNumbers = computed(() => Array.from({ length: this.pages() }, (_, i) => i + 1));
  protected readonly pageRows = computed(() => this.shown().slice((this.page() - 1) * this.size, this.page() * this.size));
  protected readonly from = computed(() => (this.page() - 1) * this.size + 1);
  protected readonly to = computed(() => Math.min(this.shown().length, this.page() * this.size));
  protected view(e: Entry): void { this.selected.set(e); this.modalOpen.set(true); }
  protected initials(name: string): string { return name.split(' ').map((w) => w[0]).slice(0, 2).join(''); }

  protected exportCsv(): void {
    const rows = this.shown().map((e) => [e.id, e.when, e.who, e.action, e.target, e.ip, e.status].map((c) => `"${c.replace(/"/g, '""')}"`).join(','));
    const url = URL.createObjectURL(new Blob([['id,when,actor,action,target,ip,status', ...rows].join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'audit-log.csv'; a.click(); URL.revokeObjectURL(url);
    this.toast.show(this.transloco.translate('admin.audit.exported'));
  }
}
