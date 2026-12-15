import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';
import { Switch } from '@shared/components/switch/switch';
import { ToastService } from '@shared/components/toast/toast.service';

type Format = 'CSV' | 'PDF' | 'Excel';
type Status = 'ready' | 'processing';
interface Export { id: number; name: string; by: string; date: string; format: Format; size: string; status: Status }
interface Schedule { id: number; name: string; when: string; next: string; format: Format; icon: 'calendar' | 'file'; tone: string; on: boolean }

const TYPES = ['growth', 'revenue', 'mastery', 'ai'];
const RANGES = ['7d', '30d', 'qtd', 'ytd'];
const FORMATS: Format[] = ['CSV', 'PDF', 'Excel'];

/** Stitch: "Reports & Exports": quick report builder, scheduled reports with toggles, recent exports with re-download. */
@Component({
  selector: 'app-admin-reports',
  imports: [Button, Icon, Select, SelectOption, Switch, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.exports'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>

      <section class="card builder" [attr.aria-labelledby]="'rb-h'">
        <div class="builder__head">
          <div class="builder__title"><span class="icon-tile tone-primary"><app-icon name="settings" [size]="20" /></span><h2 id="rb-h" class="card__title">{{ t('builder') }}</h2></div>
          <span class="chip tone-primary"><app-icon name="bolt" [size]="14" />{{ t('instant') }}</span>
        </div>
        <form class="builder__form" (submit)="$event.preventDefault(); generate()">
          <div class="f f--type"><span id="rb-type" class="label">{{ t('type') }}</span>
            <app-select labelledBy="rb-type" [value]="type()" (valueChange)="type.set($event)">@for (x of types; track x) { <app-option [value]="x">{{ t('types.' + x) }}</app-option> }</app-select></div>
          <div class="f f--range"><span id="rb-range" class="label">{{ t('range') }}</span>
            <app-select labelledBy="rb-range" [value]="range()" (valueChange)="range.set($event)">@for (x of ranges; track x) { <app-option [value]="x">{{ t('ranges.' + x) }}</app-option> }</app-select></div>
          <div class="f f--format"><span id="rb-format" class="label">{{ t('format') }}</span>
            <app-select labelledBy="rb-format" [value]="format()" (valueChange)="format.set($any($event))">@for (x of formats; track x) { <app-option [value]="x">{{ x }}</app-option> }</app-select></div>
          <div class="f f--go"><button appButton type="submit"><app-icon name="download" [size]="18" />{{ t('generate') }}</button></div>
        </form>
      </section>

      <section [attr.aria-labelledby]="'sr-h'" class="sched">
        <div class="sched__head"><h2 id="sr-h" class="card__title">{{ t('scheduled') }}</h2><span class="cp-meta">{{ t('scheduledHint') }}</span></div>
        <ul class="sched__grid">
          @for (s of schedules(); track s.id) {
            <li class="card sched__card">
              <span class="icon-tile" [class]="'tone-' + s.tone"><app-icon [name]="s.icon" [size]="20" /></span>
              <div class="sched__body">
                <h3 class="sched__name">{{ t('sched.' + s.id + '.name') }}</h3>
                <p class="cp-meta">{{ t('sched.' + s.id + '.when') }}</p>
                <div class="sched__meta"><span class="chip chip--plain">{{ s.format }}</span><span class="cp-meta">{{ t('next') }}: {{ t('sched.' + s.id + '.next') }}</span></div>
              </div>
              <app-switch [checked]="s.on" (checkedChange)="toggle(s.id, $event)" [label]="t('toggle', { name: t('sched.' + s.id + '.name') })" />
            </li>
          }
        </ul>
      </section>

      <section class="card table-card" [attr.aria-labelledby]="'re-h'">
        <div class="pad"><h2 id="re-h" class="card__title">{{ t('recent') }}</h2><p class="cp-meta">{{ t('recentHint') }}</p></div>
        <div class="table-scroll"><table class="data-table"><thead><tr>
          <th>{{ t('cols.name') }}</th><th>{{ t('cols.by') }}</th><th>{{ t('cols.date') }}</th><th>{{ t('cols.format') }}</th><th>{{ t('cols.size') }}</th><th>{{ t('cols.status') }}</th><th class="end">{{ t('cols.action') }}</th></tr></thead><tbody>
          @for (e of exports(); track e.id) {
            <tr>
              <td class="strong">{{ e.name }}</td><td class="muted">{{ e.by }}</td><td class="muted nowrap">{{ e.date }}</td>
              <td><span class="chip" [class]="e.format === 'PDF' ? 'chip tone-primary' : e.format === 'Excel' ? 'chip tone-success' : 'chip chip--plain'">{{ e.format }}</span></td>
              <td class="muted nowrap">{{ e.size }}</td>
              <td>@if (e.status === 'ready') { <span class="chip tone-success"><app-icon name="check-circle" [size]="14" />{{ t('status.ready') }}</span> } @else { <span class="chip tone-warning"><app-icon name="clock" [size]="14" />{{ t('status.processing') }}</span> }</td>
              <td class="end"><button appButton variant="soft" size="sm" type="button" [disabled]="e.status !== 'ready'" (click)="download(e)"><app-icon name="download" [size]="16" />{{ t('download') }}</button></td>
            </tr>
          }
        </tbody></table></div>
      </section>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .label { font-size: 14px; font-weight: 500; color: var(--color-text); }
    .builder { display: flex; flex-direction: column; gap: 20px; padding: 24px; }
    .builder__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .builder__title { display: flex; align-items: center; gap: 10px; } .builder__title .card__title { margin: 0; }
    .builder__form { display: grid; gap: 16px; align-items: end; }
    @container page (min-width: 760px) { .builder__form { grid-template-columns: 4fr 3fr 2fr 3fr; } }
    .f { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .f--go button { width: 100%; }
    .sched { display: flex; flex-direction: column; gap: 16px; }
    .sched__head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px; } .sched__head .card__title { margin: 0; }
    .sched__grid { display: grid; gap: 24px; margin: 0; padding: 0; list-style: none; }
    @container page (min-width: 760px) { .sched__grid { grid-template-columns: 1fr 1fr; } }
    .sched__card { display: flex; align-items: flex-start; gap: 14px; padding: 20px; }
    .sched__body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .sched__name { margin: 0; font-size: 16px; font-weight: 600; }
    .sched__body p { margin: 0; }
    .sched__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-block-start: 10px; }
    .pad { padding: 20px 24px 12px; } .pad .card__title { margin: 0; } .pad p { margin: 2px 0 0; }
    .strong { font-weight: 500; } .muted { color: var(--color-text-muted); } .nowrap { white-space: nowrap; } .end { text-align: end; }
  `,
})
export class ReportsExports {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private nextId = 10;
  protected readonly types = TYPES; protected readonly ranges = RANGES; protected readonly formats = FORMATS;
  protected readonly type = signal('growth'); protected readonly range = signal('30d'); protected readonly format = signal<Format>('CSV');
  protected readonly schedules = signal<Schedule[]>([
    { id: 1, name: 'Weekly Executive Summary', when: 'Every Monday 8:00 AM', next: 'Mon, 8:00 AM', format: 'PDF', icon: 'calendar', tone: 'primary', on: true },
    { id: 2, name: 'Monthly Billing & Tax Ledger', when: '1st of Month', next: '1st, 6:00 AM', format: 'Excel', icon: 'file', tone: 'success', on: true },
  ]);
  protected readonly exports = signal<Export[]>([
    { id: 1, name: 'Q3 Academic Mastery & Cohort Progress', by: 'Admin (A. Mansour)', date: 'Oct 24, 2024', format: 'PDF', size: '4.2 MB', status: 'ready' },
    { id: 2, name: 'User Growth & Retention Cohort', by: 'Admin (A. Mansour)', date: 'Oct 23, 2024', format: 'CSV', size: '1.8 MB', status: 'ready' },
    { id: 3, name: 'AI Usage & Token Consumption Log', by: 'System Scheduler', date: 'Oct 22, 2024', format: 'Excel', size: '—', status: 'processing' },
    { id: 4, name: 'Revenue & Churn Breakdown', by: 'Admin (S. Kareem)', date: 'Oct 18, 2024', format: 'Excel', size: '3.1 MB', status: 'ready' },
  ]);

  protected toggle(id: number, on: boolean): void { this.schedules.update((l) => l.map((s) => (s.id === id ? { ...s, on } : s))); }

  protected generate(): void {
    const id = this.nextId++;
    const name = `${this.transloco.translate('admin.exports.types.' + this.type())} (${this.transloco.translate('admin.exports.ranges.' + this.range())})`;
    this.exports.update((l) => [{ id, name, by: 'Admin (A. Mansour)', date: this.transloco.translate('admin.exports.justNow'), format: this.format(), size: '—', status: 'processing' }, ...l]);
    setTimeout(() => this.exports.update((l) => l.map((e) => (e.id === id ? { ...e, status: 'ready', size: '1.2 MB' } : e))), 2000);
    this.toast.show(this.transloco.translate('admin.exports.queued'));
  }

  protected download(e: Export): void {
    const text = `report,generated_by,date,format\n"${e.name}","${e.by}","${e.date}",${e.format}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = `${e.name.replace(/[^\w]+/g, '-').toLowerCase()}.csv`; a.click(); URL.revokeObjectURL(url);
    this.toast.show(this.transloco.translate('admin.exports.downloaded'));
  }
}
