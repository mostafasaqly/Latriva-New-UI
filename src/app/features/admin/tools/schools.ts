import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Modal } from '@shared/components/modal/modal';
import { Select, SelectOption } from '@shared/components/select/select';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { ToastService } from '@shared/components/toast/toast.service';

type Status = 'active' | 'trial' | 'expiring';
type Plan = 'enterprise' | 'custom';
interface School { id: number; name: string; place: string; plan: Plan; used: number; seats: number; renewal: string; status: Status; tone: string }

const FILTERS = ['all', 'active', 'trial', 'expiring'];
const STATUS_TONE: Record<Status, string> = { active: 'success', trial: 'primary', expiring: 'warning' };
const PLANS: Plan[] = ['enterprise', 'custom'];
const STATUSES: Status[] = ['active', 'trial', 'expiring'];
const TONES = ['primary', 'success', 'warning', 'neutral'];

/** Stitch: "Schools / Organizations": KPIs, search + status pills, table with seats used and renewal date, Manage and Add School modal. */
@Component({
  selector: 'app-admin-schools',
  imports: [Button, Icon, Modal, Select, SelectOption, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.schools'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton type="button" (click)="openAdd()"><app-icon name="plus" [size]="18" />{{ t('add') }}</button></div>
      </header>

      <section class="cp-kpis kpis" [attr.aria-label]="t('kpiLabel')">
        <app-stat-card icon="building" tone="primary" [label]="t('kpi.schools')" [value]="14 + added()" [trend]="t('kpi.schoolsTrend')" />
        <app-stat-card icon="book-open" tone="primary" [label]="t('kpi.students')" value="4,120" [trend]="t('kpi.seats')" />
        <app-stat-card icon="users" tone="warning" [label]="t('kpi.teachers')" value="310" [trend]="t('kpi.campuses', { n: 14 + added() })" />
        <app-stat-card icon="shield" tone="success" [label]="t('kpi.licenses')" value="92%" [trend]="t('kpi.healthy')" />
      </section>

      <section class="card bar">
        <div class="search-field bar__search"><app-icon name="search" [size]="18" /><input class="input" type="search" [placeholder]="t('search')" [attr.aria-label]="t('search')" (input)="q.set($any($event.target).value)" /></div>
        <div class="pills" role="group" [attr.aria-label]="t('statusFilter')">
          @for (f of filters; track f) { <button type="button" class="pill" [class.is-active]="filter() === f" [attr.aria-pressed]="filter() === f" (click)="filter.set(f)">{{ t('filters.' + f) }}</button> }
        </div>
      </section>

      <section class="card table-card">
        <div class="table-scroll"><table class="data-table"><thead><tr>
          <th>{{ t('cols.name') }}</th><th>{{ t('cols.place') }}</th><th>{{ t('cols.plan') }}</th><th class="seatc">{{ t('cols.seats') }}</th><th>{{ t('cols.renewal') }}</th><th>{{ t('cols.status') }}</th><th class="is-end">{{ t('cols.action') }}</th>
        </tr></thead><tbody>
          @for (s of shown(); track s.id) {
            <tr>
              <td><div class="who"><span class="logo" [class]="'logo tone-' + s.tone">{{ initials(s.name) }}</span><span class="who__name">{{ s.name }}</span></div></td>
              <td class="cp-meta">{{ s.place }}</td>
              <td><span class="chip" [class]="'chip ' + (s.plan === 'enterprise' ? 'tone-primary' : 'tone-neutral')">{{ t('plans.' + s.plan) }}</span></td>
              <td><div class="seat"><div class="seat__row"><strong>{{ s.used.toLocaleString() }} / {{ s.seats.toLocaleString() }}</strong><span class="cp-meta">{{ pct(s) }}%</span></div><div class="track"><div class="fill" [class.is-warn]="s.status === 'expiring'" [style.width.%]="pct(s)"></div></div></div></td>
              <td class="cp-meta nowrap">{{ date(s.renewal) }}</td>
              <td><span class="chip nowrap" [class]="'chip tone-' + tone[s.status]">{{ t('status.' + s.status) }}</span></td>
              <td class="is-end"><button appButton variant="outline" size="sm" type="button" (click)="openManage(s)">{{ t('manage') }}</button></td>
            </tr>
          }
        </tbody></table></div>
        @if (!shown().length) { <div class="empty-state"><app-icon name="search" [size]="32" /><p>{{ t('empty') }}</p></div> }
      </section>

      <app-modal [(open)]="modalOpen" [heading]="editId() ? t('modal.manage') : t('modal.add')" [closeLabel]="t('modal.cancel')">
        <div><label class="label" for="sc-name">{{ t('modal.name') }}</label><input id="sc-name" class="input" [value]="fName()" (input)="fName.set($any($event.target).value)" /></div>
        <div><label class="label" for="sc-place">{{ t('modal.place') }}</label><input id="sc-place" class="input" [value]="fPlace()" (input)="fPlace.set($any($event.target).value)" /></div>
        <div class="two">
          <div><span class="label" id="sc-plan">{{ t('cols.plan') }}</span><app-select labelledBy="sc-plan" [value]="fPlan()" (valueChange)="fPlan.set($event)">@for (p of plans; track p) { <app-option [value]="p">{{ t('plans.' + p) }}</app-option> }</app-select></div>
          <div><span class="label" id="sc-status">{{ t('cols.status') }}</span><app-select labelledBy="sc-status" [value]="fStatus()" (valueChange)="fStatus.set($event)">@for (p of statuses; track p) { <app-option [value]="p">{{ t('status.' + p) }}</app-option> }</app-select></div>
        </div>
        <div class="two">
          <div><label class="label" for="sc-seats">{{ t('modal.seats') }}</label><input id="sc-seats" class="input" type="number" min="1" [value]="fSeats()" (input)="fSeats.set($any($event.target).value)" /></div>
          <div><label class="label" for="sc-ren">{{ t('cols.renewal') }}</label><input id="sc-ren" class="input" type="date" [value]="fRenewal()" (input)="fRenewal.set($any($event.target).value)" /></div>
        </div>
        <ng-container modalFooter>
          <button appButton variant="ghost" type="button" (click)="modalOpen.set(false)">{{ t('modal.cancel') }}</button>
          <button appButton type="button" [disabled]="!fName().trim() || !(+fSeats() > 0)" (click)="save()">{{ t('modal.save') }}</button>
        </ng-container>
      </app-modal>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; @container page (width < 1000px) { grid-template-columns: repeat(2, minmax(0, 1fr)); } @container page (width < 560px) { grid-template-columns: 1fr; } }
    .bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 16px; }
    .bar__search { flex: 1 1 280px; max-width: 448px; .input { padding-block: 9px; } }
    .pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .pill { padding: 6px 14px; border: 0; border-radius: 99px; background: var(--color-surface-sunken); color: var(--color-text-muted); font: inherit; font-size: 14px; font-weight: 500; cursor: pointer; &:hover { background: var(--color-border); } &.is-active { background: var(--color-primary); color: #fff; } }
    .logo { display: grid; place-items: center; width: 36px; height: 36px; flex: none; border-radius: var(--radius-input); font-size: 14px; font-weight: 600; }
    .seatc { min-width: 150px; }
    .data-table { min-width: 0; width: 100%; }
    :is(th, td) { padding-inline: 12px; }
    th { white-space: normal; }
    .logo.tone-primary { background: color-mix(in srgb, var(--color-primary) 14%, transparent); color: var(--color-primary); }
    .logo.tone-success { background: color-mix(in srgb, var(--color-success, #059669) 16%, transparent); color: var(--color-success, #059669); }
    .logo.tone-warning { background: color-mix(in srgb, var(--color-warning, #f59e0b) 18%, transparent); color: var(--color-warning, #b45309); }
    .logo.tone-neutral { background: var(--color-surface-sunken); color: var(--color-text-muted); }
    .seat { display: flex; flex-direction: column; gap: 6px; }
    .seat__row { display: flex; justify-content: space-between; font-size: 12px; strong { font-weight: 500; color: var(--color-text); } }
    .track { height: 8px; border-radius: 99px; background: var(--color-surface-sunken); overflow: hidden; }
    .fill { height: 100%; border-radius: 99px; background: var(--color-primary); &.is-warn { background: var(--color-warning, #f59e0b); } }
    .nowrap { white-space: nowrap; }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .empty-state p { margin: 0; }
  `,
})
export class Schools {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly filters = FILTERS; protected readonly tone = STATUS_TONE; protected readonly plans = PLANS; protected readonly statuses = STATUSES;
  protected readonly q = signal(''); protected readonly filter = signal('all');
  protected readonly modalOpen = signal(false); protected readonly editId = signal<number | null>(null);
  protected readonly fName = signal(''); protected readonly fPlace = signal(''); protected readonly fPlan = signal<string>('enterprise'); protected readonly fStatus = signal<string>('active');
  protected readonly fSeats = signal('500'); protected readonly fRenewal = signal('2027-01-01');
  private nextId = 5;
  protected readonly list = signal<School[]>([
    { id: 1, name: 'Al Noor International School', place: 'Saudi Arabia, Riyadh', plan: 'enterprise', used: 840, seats: 1000, renewal: '2025-11-15', status: 'active', tone: 'primary' },
    { id: 2, name: 'Cairo STEM Academy', place: 'Egypt, Cairo', plan: 'custom', used: 465, seats: 500, renewal: '2026-01-08', status: 'active', tone: 'success' },
    { id: 3, name: 'Riyadh Modern High', place: 'Saudi Arabia, Riyadh', plan: 'enterprise', used: 1120, seats: 1200, renewal: '2025-05-28', status: 'expiring', tone: 'warning' },
    { id: 4, name: 'Alexandria Prep', place: 'Egypt, Alexandria', plan: 'custom', used: 180, seats: 250, renewal: '2025-06-12', status: 'trial', tone: 'neutral' },
  ]);
  protected readonly added = computed(() => this.list().length - 4);
  protected readonly shown = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.list().filter((s) => (this.filter() === 'all' || s.status === this.filter()) && (!q || `${s.name} ${s.place} ${s.plan}`.toLowerCase().includes(q)));
  });

  protected pct(s: School): number { return Math.round((s.used / s.seats) * 100); }
  protected initials(n: string): string { return n.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase(); }
  protected date(iso: string): string { return new Intl.DateTimeFormat(this.transloco.getActiveLang(), { dateStyle: 'medium' }).format(new Date(iso)); }
  protected openAdd(): void { this.editId.set(null); this.fName.set(''); this.fPlace.set(''); this.fPlan.set('enterprise'); this.fStatus.set('trial'); this.fSeats.set('500'); this.fRenewal.set('2027-01-01'); this.modalOpen.set(true); }
  protected openManage(s: School): void { this.editId.set(s.id); this.fName.set(s.name); this.fPlace.set(s.place); this.fPlan.set(s.plan); this.fStatus.set(s.status); this.fSeats.set(String(s.seats)); this.fRenewal.set(s.renewal); this.modalOpen.set(true); }
  protected save(): void {
    const data = { name: this.fName().trim(), place: this.fPlace().trim(), plan: this.fPlan() as Plan, status: this.fStatus() as Status, seats: Number(this.fSeats()), renewal: this.fRenewal() };
    const id = this.editId();
    if (id) this.list.update((l) => l.map((s) => (s.id === id ? { ...s, ...data, used: Math.min(s.used, data.seats) } : s)));
    else this.list.update((l) => [...l, { id: this.nextId++, used: 0, tone: TONES[l.length % TONES.length], ...data }]);
    this.modalOpen.set(false); this.toast.saved();
  }
}
