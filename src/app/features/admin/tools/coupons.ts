import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Modal } from '@shared/components/modal/modal';
import { Select, SelectOption } from '@shared/components/select/select';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { ToastService } from '@shared/components/toast/toast.service';

type Status = 'active' | 'scheduled' | 'expired' | 'inactive';
type Kind = 'pct' | 'fixed';
interface Coupon { id: number; code: string; kind: Kind; value: number; plans: string; used: number; max: number; until: string | null; status: Status }

const PLAN_CHOICES = ['all', 'plus', 'family', 'plus,family'];
const PLAN_LABEL: Record<string, string> = { all: 'All Plans', plus: 'Plus', family: 'Family Plus', 'plus,family': 'Plus, Family Plus' };
const TABS = ['all', 'active', 'scheduled', 'expired'];
const STATUS_TONE: Record<Status, string> = { active: 'success', scheduled: 'warning', expired: '', inactive: '' };

/** Stitch: "Coupons & Discounts": KPI row, status tabs + search, table with plans / redemptions bar, create + edit modal. */
@Component({
  selector: 'app-admin-coupons',
  imports: [Button, Icon, Modal, Select, SelectOption, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.coupons'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="openCreate()"><app-icon name="plus" [size]="18" />{{ t('new') }}</button></div>
      </header>

      <section class="cp-kpis kpis">
        <app-stat-card icon="award" tone="primary" [label]="t('kpi.active')" value="6" [trend]="t('kpi.activeTrend')" />
        <app-stat-card icon="users" tone="success" [label]="t('kpi.redemptions')" value="1,248" [trend]="t('kpi.redemptionsTrend')" />
        <app-stat-card icon="dollar" tone="warning" [label]="t('kpi.revenue')" value="$14,320" [trend]="t('kpi.revenueTrend')" />
        <app-stat-card icon="activity" tone="primary" [label]="t('kpi.avg')" value="22" unit="%" [trend]="t('kpi.avgTrend', { n: 6 })" />
      </section>

      <section class="card table-card">
        <div class="bar">
          <div class="tabs-pill" role="tablist" [attr.aria-label]="t('cols.status')">
            @for (x of tabs; track x) { <button type="button" role="tab" class="tp" [class.is-active]="tab() === x" [attr.aria-selected]="tab() === x" (click)="tab.set(x)">{{ t('tabs.' + x) }}</button> }
          </div>
          <div class="search-field bar__search"><app-icon name="search" [size]="18" /><input class="input" type="search" [placeholder]="t('search')" [attr.aria-label]="t('search')" (input)="q.set($any($event.target).value)" /></div>
        </div>
        <div class="table-scroll"><table class="data-table"><thead><tr>
          <th>{{ t('cols.code') }}</th><th>{{ t('cols.discount') }}</th><th>{{ t('cols.plans') }}</th><th class="red">{{ t('cols.redemptions') }}</th><th>{{ t('cols.until') }}</th><th>{{ t('cols.status') }}</th><th class="is-end">{{ t('cols.actions') }}</th>
        </tr></thead><tbody>
          @for (c of shown(); track c.id) {
            <tr [class.is-dim]="c.status === 'expired'">
              <td><span class="code">{{ c.code }}</span></td>
              <td class="is-strong">{{ c.kind === 'pct' ? t('off', { v: c.value + '%' }) : t('offMonth', { v: c.value }) }}</td>
              <td class="cp-meta">{{ planLabel(c.plans, t('allPlans')) }}</td>
              <td><div class="used"><div class="used__row"><strong>{{ c.used.toLocaleString() }} / {{ c.max.toLocaleString() }}</strong><span>{{ pct(c) }}%</span></div><div class="used__track"><div class="used__fill" [class.is-warn]="pct(c) >= 90 && c.status !== 'expired'" [class.is-done]="c.status === 'expired'" [style.width.%]="pct(c)"></div></div></div></td>
              <td class="cp-meta">{{ c.until ? date(c.until) : t('noExpiry') }}</td>
              <td><span class="chip" [class]="'chip tone-' + tone[c.status]">{{ t('status.' + c.status) }}</span></td>
              <td class="is-end"><div class="acts"><button type="button" class="act" (click)="openEdit(c)">{{ t('edit') }}</button>
                @if (c.status === 'inactive') { <button type="button" class="act" (click)="setStatus(c.id, 'active')">{{ t('activate') }}</button> }
                @else { <button type="button" class="act act--danger" [disabled]="c.status === 'expired'" (click)="setStatus(c.id, 'inactive')">{{ t('deactivate') }}</button> }
              </div></td>
            </tr>
          }
        </tbody></table></div>
        @if (!shown().length) { <div class="empty-state"><app-icon name="search" [size]="32" /><p class="empty-title">{{ t('emptyTitle') }}</p><p>{{ t('empty') }}</p></div> }
      </section>

      <app-modal [(open)]="modalOpen" [heading]="editId() ? t('modal.edit') : t('modal.create')" [closeLabel]="t('modal.cancel')">
        <div><label class="label" for="cp-code">{{ t('modal.code') }}</label><input id="cp-code" class="input mono" [placeholder]="t('modal.codeHint')" [value]="fCode()" (input)="fCode.set($any($event.target).value)" /></div>
        <div class="two">
          <div><label class="label" for="cp-disc">{{ t('modal.discount') }}</label><input id="cp-disc" class="input" [placeholder]="t('modal.discountHint')" [value]="fDiscount()" (input)="fDiscount.set($any($event.target).value)" /></div>
          <div><label class="label" for="cp-max">{{ t('modal.max') }}</label><input id="cp-max" class="input" type="number" min="1" placeholder="500" [value]="fMax()" (input)="fMax.set($any($event.target).value)" /></div>
        </div>
        <div><span class="label" id="cp-plans">{{ t('modal.plans') }}</span><app-select labelledBy="cp-plans" [value]="fPlans()" (valueChange)="fPlans.set($event)">@for (p of planChoices; track p) { <app-option [value]="p">{{ planLabel(p, t('allPlans')) }}</app-option> }</app-select></div>
        <ng-container modalFooter>
          <button appButton variant="ghost" type="button" (click)="modalOpen.set(false)">{{ t('modal.cancel') }}</button>
          <button appButton type="button" [disabled]="!canSave()" (click)="save()">{{ t('modal.save') }}</button>
        </ng-container>
      </app-modal>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; @container page (width < 1100px) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; } @container page (width < 560px) { grid-template-columns: 1fr; } }
    .bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 24px; border-bottom: 1px solid var(--color-border); }
    .bar__search { width: 288px; max-width: 100%; .input { padding-block: 9px; } @container page (width < 720px) { width: 100%; } }
    .tabs-pill { display: inline-flex; padding: 4px; border-radius: var(--radius-input); background: var(--color-surface-sunken); }
    .tp { padding: 6px 14px; border: 0; border-radius: 6px; background: none; color: var(--color-text-muted); font: inherit; font-size: 14px; font-weight: 500; cursor: pointer; &:hover { color: var(--color-text); } &.is-active { background: var(--color-surface); color: var(--color-text); box-shadow: var(--shadow-card, 0 1px 2px rgb(15 23 42 / 8%)); } }
    .code { display: inline-block; padding: 4px 10px; border: 1px solid var(--color-border); border-radius: 6px; background: var(--color-surface-muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; font-weight: 600; color: var(--color-text); }
    .is-dim .code, .is-dim .is-strong { color: var(--color-text-muted); }
    .red { min-width: 180px; }
    .used { display: flex; flex-direction: column; gap: 6px; min-width: 150px; }
    .used__row { display: flex; justify-content: space-between; font-size: 12px; color: var(--color-text-muted); strong { font-weight: 500; color: var(--color-text); } }
    .used__track { height: 6px; border-radius: 99px; background: var(--color-surface-sunken); overflow: hidden; }
    .used__fill { height: 100%; border-radius: 99px; background: var(--color-primary); &.is-warn { background: var(--color-warning, #f59e0b); } &.is-done { background: var(--color-text-subtle); } }
    .acts { display: inline-flex; gap: 4px; }
    .act { padding: 6px 10px; border: 0; border-radius: var(--radius-input); background: none; color: var(--color-primary); font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; &:hover:not(:disabled) { background: var(--color-primary-soft); } &:disabled { color: var(--color-text-subtle); cursor: not-allowed; } }
    .act--danger { color: var(--color-danger, #dc2626); &:hover:not(:disabled) { background: var(--color-danger-soft, #fee2e2); } }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .empty-title { font-weight: 600; color: var(--color-text); }
    p { margin: 0; }
  `,
})
export class Coupons {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly tabs = TABS; protected readonly planChoices = PLAN_CHOICES; protected readonly tone = STATUS_TONE;
  protected readonly tab = signal('all'); protected readonly q = signal('');
  protected readonly modalOpen = signal(false); protected readonly editId = signal<number | null>(null);
  protected readonly fCode = signal(''); protected readonly fDiscount = signal(''); protected readonly fMax = signal(''); protected readonly fPlans = signal('all');
  private nextId = 7;
  protected readonly list = signal<Coupon[]>([
    { id: 1, code: 'BACKTOSCHOOL25', kind: 'pct', value: 25, plans: 'plus,family', used: 342, max: 500, until: '2025-10-31', status: 'active' },
    { id: 2, code: 'FAMILY20', kind: 'pct', value: 20, plans: 'family', used: 418, max: 1000, until: '2025-12-31', status: 'active' },
    { id: 3, code: 'ALNOOR50', kind: 'pct', value: 50, plans: 'all', used: 185, max: 200, until: '2026-06-30', status: 'active' },
    { id: 4, code: 'WELCOME10', kind: 'fixed', value: 5, plans: 'all', used: 303, max: 500, until: null, status: 'active' },
    { id: 5, code: 'RAMADAN30', kind: 'pct', value: 30, plans: 'plus,family', used: 0, max: 1500, until: '2026-03-30', status: 'scheduled' },
    { id: 6, code: 'SUMMER15', kind: 'pct', value: 15, plans: 'plus', used: 250, max: 250, until: '2025-08-31', status: 'expired' },
  ]);

  protected readonly activeCount = computed(() => this.list().filter((c) => c.status === 'active').length);
  protected readonly redemptions = computed(() => this.list().reduce((n, c) => n + c.used, 0).toLocaleString());
  protected readonly avg = computed(() => { const a = this.list().filter((c) => c.status === 'active' && c.kind === 'pct'); return a.length ? Math.round(a.reduce((n, c) => n + c.value, 0) / a.length) : 0; });
  protected readonly shown = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.list().filter((c) => (this.tab() === 'all' || c.status === this.tab()) && (!q || `${c.code} ${PLAN_LABEL[c.plans] ?? ''}`.toLowerCase().includes(q)));
  });
  protected readonly canSave = computed(() => !!this.fCode().trim() && this.parse(this.fDiscount()) !== null && Number(this.fMax()) > 0);

  protected pct(c: Coupon): number { return Math.round((c.used / c.max) * 100); }
  protected planLabel(p: string, all: string): string { return p === 'all' ? all : PLAN_LABEL[p] ?? p; }
  protected date(iso: string): string { return new Intl.DateTimeFormat(this.transloco.getActiveLang(), { dateStyle: 'medium' }).format(new Date(iso)); }
  private parse(text: string): { kind: Kind; value: number } | null {
    const n = parseFloat(text.replace(/[^0-9.]/g, ''));
    return n > 0 ? { kind: text.includes('%') ? 'pct' : 'fixed', value: n } : null;
  }
  protected setStatus(id: number, status: Status): void { this.list.update((l) => l.map((c) => (c.id === id ? { ...c, status } : c))); }

  protected openCreate(): void { this.editId.set(null); this.fCode.set(''); this.fDiscount.set(''); this.fMax.set(''); this.fPlans.set('all'); this.modalOpen.set(true); }
  protected openEdit(c: Coupon): void { this.editId.set(c.id); this.fCode.set(c.code); this.fDiscount.set(c.kind === 'pct' ? `${c.value}% off` : `$${c.value}/mo off`); this.fMax.set(String(c.max)); this.fPlans.set(c.plans); this.modalOpen.set(true); }
  protected save(): void {
    const d = this.parse(this.fDiscount()); if (!d || !this.canSave()) return;
    const data = { code: this.fCode().trim().toUpperCase(), ...d, max: Number(this.fMax()), plans: this.fPlans() };
    const id = this.editId();
    if (id) this.list.update((l) => l.map((c) => (c.id === id ? { ...c, ...data } : c)));
    else this.list.update((l) => [{ id: this.nextId++, used: 0, until: null, status: 'active', ...data }, ...l]);
    this.modalOpen.set(false);
    this.toast.saved();
  }
}
