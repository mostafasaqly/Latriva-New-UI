import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { ToastService } from '@shared/components/toast/toast.service';

type Status = 'open' | 'progress' | 'waiting' | 'resolved';
type Priority = 'urgent' | 'high' | 'normal';
interface Msg { sender: string; time: string; text: string; admin: boolean }
interface Ticket { id: string; subject: string; requester: string; role: 'student' | 'teacher' | 'parent'; priority: Priority; assignee: string; minutes: number; status: Status; thread: Msg[] }

const STATUSES: Status[] = ['open', 'progress', 'waiting', 'resolved'];
const PRIORITIES: Priority[] = ['urgent', 'high', 'normal'];
const PRIORITY_TONE: Record<Priority, string> = { urgent: 'danger', high: 'warning', normal: 'neutral' };
const STATUS_TONE: Record<Status, string> = { open: 'primary', progress: 'warning', waiting: 'neutral', resolved: 'success' };

const DATA: Ticket[] = [
  { id: '#TKT-4092', subject: 'Unable to upload Biology PDF', requester: 'Layla Mansour', role: 'student', priority: 'urgent', assignee: 'Omar Khalid', minutes: 12, status: 'open', thread: [
    { sender: 'Layla Mansour', time: 'Today, 10:14 AM', text: 'Hi, I keep getting a 413 error when trying to upload my Biology lab report PDF (14MB) to the Grade 11 assignment portal.', admin: false },
    { sender: 'Omar Khalid', time: 'Today, 10:22 AM', text: 'Thanks for reporting this, Layla. I am checking the file size limit configuration for Grade 11 Biology right now.', admin: true }] },
  { id: '#TKT-4089', subject: 'Parent link request pending 3 days', requester: 'Tariq Al-Zahrani', role: 'parent', priority: 'high', assignee: 'Nadia Hassan', minutes: 45, status: 'progress', thread: [
    { sender: 'Tariq Al-Zahrani', time: '3 days ago', text: "I submitted a link request to connect my account with my son Yusuf's student profile, but it is still showing as pending.", admin: false },
    { sender: 'Nadia Hassan', time: 'Today, 09:40 AM', text: 'Hello Tariq, we are verifying the school enrollment ID and will approve the link shortly.', admin: true }] },
  { id: '#TKT-4085', subject: 'Billing double charge', requester: 'Dr. Samira Haddad', role: 'teacher', priority: 'urgent', assignee: 'Karim Nabil', minutes: 60, status: 'open', thread: [
    { sender: 'Dr. Samira Haddad', time: 'Today, 09:15 AM', text: 'My department subscription was charged twice on the 1st of the month. Please refund the duplicate transaction #INV-8821.', admin: false }] },
  { id: '#TKT-4081', subject: 'Quiz timer froze during midterm', requester: 'Zaid Ibrahim', role: 'student', priority: 'high', assignee: 'Omar Khalid', minutes: 180, status: 'waiting', thread: [
    { sender: 'Zaid Ibrahim', time: 'Yesterday, 4:20 PM', text: "The countdown timer froze at 12:00 during my Physics midterm and wouldn't let me submit.", admin: false },
    { sender: 'Omar Khalid', time: 'Today, 07:30 AM', text: "We've reset your attempt window. Could you confirm which browser and version you were using?", admin: true }] },
  { id: '#TKT-4076', subject: 'Request to add Arabic subtitles to Chemistry 101', requester: 'Mona El-Sayed', role: 'teacher', priority: 'normal', assignee: 'Nadia Hassan', minutes: 1440, status: 'resolved', thread: [
    { sender: 'Mona El-Sayed', time: '2 days ago', text: 'Can we enable Arabic closed captions for the 4 new Chemistry 101 lab videos?', admin: false },
    { sender: 'Nadia Hassan', time: 'Yesterday, 2:10 PM', text: 'Arabic captions have been generated and published for all 4 videos. Marking this resolved!', admin: true }] },
];

/** Stitch: "Support Tickets": KPIs, status tabs + search + priority filter, ticket table and a detail / reply panel. */
@Component({
  selector: 'app-admin-support-tickets',
  imports: [Button, Icon, Select, SelectOption, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.tickets'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton variant="outline" type="button" (click)="exportCsv()"><app-icon name="download" [size]="18" />{{ t('export') }}</button></div>
      </header>

      <section class="cp-kpis kpis" [attr.aria-label]="t('kpi.label')">
        <app-stat-card icon="chat" tone="primary" [label]="t('kpi.open')" value="18" [trend]="t('kpi.urgent', { n: 4 })" />
        <app-stat-card icon="timer" tone="warning" [label]="t('kpi.response')" value="1h 12m" [trend]="t('kpi.faster')" />
        <app-stat-card icon="check-circle" tone="success" [label]="t('kpi.resolved')" value="94" [trend]="t('kpi.vsLast')" />
        <app-stat-card icon="star" tone="primary" [label]="t('kpi.csat')" value="96%" [trend]="t('kpi.ratings', { n: 128 })" />
      </section>

      <section class="card toolbar">
        <div class="tabs-row" role="tablist" [attr.aria-label]="t('statusFilter')">
          <button type="button" role="tab" class="tb" [class.is-active]="status() === ''" [attr.aria-selected]="status() === ''" (click)="status.set('')">{{ t('all') }}</button>
          @for (s of statuses; track s) { <button type="button" role="tab" class="tb" [class.is-active]="status() === s" [attr.aria-selected]="status() === s" (click)="status.set(s)">{{ t('status.' + s) }}</button> }
        </div>
        <div class="tools">
          <div class="search-field tools__search"><app-icon name="search" [size]="18" /><input class="input" type="search" [placeholder]="t('search')" [attr.aria-label]="t('search')" (input)="q.set($any($event.target).value)" /></div>
          <div class="tools__prio"><span class="cp-meta" id="tk-prio">{{ t('priorityLabel') }}</span><app-select labelledBy="tk-prio" [value]="priority()" (valueChange)="priority.set($event)"><app-option value="">{{ t('allPriorities') }}</app-option>@for (p of priorities; track p) { <app-option [value]="p">{{ t('priority.' + p) }}</app-option> }</app-select></div>
        </div>
      </section>

      <div class="split">
        <section class="card table-card">
          <div class="table-scroll"><table class="data-table"><thead><tr>
            <th>{{ t('cols.ticket') }}</th><th>{{ t('cols.requester') }}</th><th>{{ t('cols.priority') }}</th><th>{{ t('cols.assigned') }}</th><th>{{ t('cols.updated') }}</th><th>{{ t('cols.status') }}</th>
          </tr></thead><tbody>
            @for (k of shown(); track k.id) {
              <tr class="pick" [class.is-picked]="k.id === selectedId()" tabindex="0" [attr.aria-selected]="k.id === selectedId()" (click)="selectedId.set(k.id)" (keydown.enter)="selectedId.set(k.id)">
                <td><div class="tk"><span class="tk__id">{{ k.id }}</span><span class="tk__subject">{{ k.subject }}</span></div></td>
                <td><div class="tk"><span>{{ k.requester }}</span><span class="chip chip--sm">{{ t('roles.' + k.role) }}</span></div></td>
                <td><span class="chip" [class]="'chip tone-' + ptone[k.priority]">{{ t('priority.' + k.priority) }}</span></td>
                <td class="cp-meta">{{ k.assignee }}</td>
                <td class="cp-meta nowrap">{{ ago(k.minutes) }}</td>
                <td><span class="chip nowrap" [class]="'chip tone-' + stone[k.status]">{{ t('status.' + k.status) }}</span></td>
              </tr>
            }
          </tbody></table></div>
          @if (!shown().length) { <div class="empty-state"><app-icon name="mail" [size]="32" /><p class="empty-title">{{ t('emptyTitle') }}</p><p>{{ t('empty') }}</p></div> }
        </section>

        @if (current(); as k) {
          <aside class="card detail" [attr.aria-label]="k.subject">
            <div class="detail__head">
              <div class="detail__badges"><span class="tk__id">{{ k.id }}</span><span class="chip" [class]="'chip tone-' + ptone[k.priority]">{{ t('priority.' + k.priority) }}</span><span class="chip" [class]="'chip tone-' + stone[k.status]">{{ t('status.' + k.status) }}</span></div>
              <h2 class="card__title">{{ k.subject }}</h2>
            </div>
            <div class="meta">
              <div><span class="k">{{ t('cols.requester') }}</span><div class="meta__row"><strong>{{ k.requester }}</strong><span class="chip chip--sm">{{ t('roles.' + k.role) }}</span></div></div>
              <div><span class="k">{{ t('cols.assigned') }}</span><strong>{{ k.assignee }}</strong></div>
            </div>
            <div class="thread">
              @for (m of k.thread; track $index) {
                <div class="msg" [class.msg--admin]="m.admin"><div class="msg__top"><strong>{{ m.sender }}</strong><span class="cp-meta">{{ m.time }}</span></div><p dir="auto">{{ m.text }}</p></div>
              }
            </div>
            <div class="reply">
              <label class="label" for="tk-reply">{{ t('replyLabel') }}</label>
              <textarea id="tk-reply" class="input" rows="3" [placeholder]="t('replyHint')" [value]="draft()" (input)="draft.set($any($event.target).value)"></textarea>
              <div class="reply__actions">
                <button appButton variant="success" type="button" (click)="resolve()"><app-icon name="check-circle" [size]="18" />{{ t('resolve') }}</button>
                <button appButton type="button" [disabled]="!draft().trim()" (click)="reply()"><app-icon name="arrow-right" [size]="18" class="flip-rtl" />{{ t('reply') }}</button>
              </div>
            </div>
          </aside>
        }
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; @container page (width < 1100px) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; } @container page (width < 560px) { grid-template-columns: 1fr; } }
    .toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 16px; }
    .tabs-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .tb { padding: 6px 14px; border: 0; border-radius: var(--radius-input); background: none; color: var(--color-text-muted); font: inherit; font-size: 14px; font-weight: 500; cursor: pointer; &:hover { background: var(--color-surface-muted); } &.is-active { background: var(--color-primary); color: #fff; } }
    .tools { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .tools__search { width: 256px; max-width: 100%; .input { padding-block: 9px; } }
    .tools__prio { display: flex; align-items: center; gap: 8px; --select-padding-block: 9px; }
    .split { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 5fr); gap: 24px; align-items: start; @container page (width < 1000px) { grid-template-columns: minmax(0, 1fr); } }
    .pick { cursor: pointer; &:hover { background: var(--color-surface-muted); } &.is-picked { background: var(--color-primary-soft); } }
    .tk { display: flex; flex-direction: column; gap: 2px; align-items: flex-start; }
    .tk__id { font-size: 12px; font-weight: 600; color: var(--color-primary); }
    .tk__subject { font-weight: 500; color: var(--color-text); display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
    .chip--sm { padding: 1px 8px; font-size: 11px; background: var(--color-surface-sunken); color: var(--color-text-muted); }
    .nowrap { white-space: nowrap; }
    .detail { gap: 20px; padding: 24px; position: sticky; top: 96px; @container page (width < 1100px) { position: static; } }
    .detail__head { display: flex; flex-direction: column; gap: 8px; padding-bottom: 16px; border-bottom: 1px solid var(--color-border); }
    .detail__badges { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .split .data-table { min-width: 0; width: 100%; }
    .split :is(th, td) { padding-inline: 10px; }
    .split th { text-transform: none; letter-spacing: 0; font-size: 13px; }
    .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 14px; border-radius: var(--radius-input); background: var(--color-surface-muted); }
    .meta__row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 2px; }
    .k { display: block; font-size: 11px; font-weight: 600; color: var(--color-text-muted); }
    .thread { display: flex; flex-direction: column; gap: 12px; max-height: 288px; overflow-y: auto; }
    .msg { padding: 14px; border: 1px solid var(--color-border); border-radius: var(--radius-input); background: var(--color-surface-muted); }
    .msg--admin { border-color: var(--color-primary-border, var(--color-primary-soft)); background: var(--color-primary-soft); }
    .msg__top { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 4px; font-size: 12px; }
    .msg p { margin: 0; font-size: 14px; color: var(--color-text); }
    .reply { display: flex; flex-direction: column; gap: 12px; padding-top: 12px; border-top: 1px solid var(--color-border); textarea { resize: none; } }
    .reply__actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .empty-title { font-weight: 600; color: var(--color-text); }
    p { margin: 0; }
  `,
})
export class SupportTickets {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly statuses = STATUSES; protected readonly priorities = PRIORITIES; protected readonly ptone = PRIORITY_TONE; protected readonly stone = STATUS_TONE;
  protected readonly tickets = signal<Ticket[]>(DATA);
  protected readonly status = signal(''); protected readonly priority = signal(''); protected readonly q = signal('');
  protected readonly selectedId = signal(DATA[0].id); protected readonly draft = signal('');
  protected readonly openCount = computed(() => this.tickets().filter((k) => k.status !== 'resolved').length + 15);
  protected readonly urgentCount = computed(() => this.tickets().filter((k) => k.priority === 'urgent' && k.status !== 'resolved').length + 2);
  protected readonly shown = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.tickets().filter((k) => (!this.status() || k.status === this.status()) && (!this.priority() || k.priority === this.priority()) && (!q || `${k.id} ${k.subject} ${k.requester}`.toLowerCase().includes(q)));
  });
  protected readonly current = computed(() => this.tickets().find((k) => k.id === this.selectedId()) ?? this.tickets()[0] ?? null);

  protected ago(min: number): string {
    const f = new Intl.RelativeTimeFormat(this.transloco.getActiveLang(), { numeric: 'auto', style: 'narrow' });
    if (min === 0) return f.format(0, 'second');
    return min < 60 ? f.format(-min, 'minute') : min < 1440 ? f.format(-Math.round(min / 60), 'hour') : f.format(-Math.round(min / 1440), 'day');
  }
  private patch(id: string, fn: (k: Ticket) => Ticket): void { this.tickets.update((l) => l.map((k) => (k.id === id ? fn(k) : k))); }
  protected reply(): void {
    const text = this.draft().trim(); const k = this.current(); if (!text || !k) return;
    this.patch(k.id, (x) => ({ ...x, minutes: 0, status: x.status === 'open' ? 'progress' : x.status, thread: [...x.thread, { sender: this.transloco.translate('admin.tickets.you'), time: this.transloco.translate('admin.tickets.justNow'), text, admin: true }] }));
    this.draft.set('');
  }
  protected resolve(): void { const k = this.current(); if (k) { this.patch(k.id, (x) => ({ ...x, status: 'resolved', minutes: 0 })); this.toast.show(this.transloco.translate('admin.tickets.resolvedToast')); } }
  protected exportCsv(): void {
    const rows = this.shown().map((k) => [k.id, k.subject, k.requester, k.role, k.priority, k.assignee, k.status].map((c) => `"${c.replace(/"/g, '""')}"`).join(','));
    const url = URL.createObjectURL(new Blob([['id,subject,requester,role,priority,assigned,status', ...rows].join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'support-tickets.csv'; a.click(); URL.revokeObjectURL(url);
  }
}
