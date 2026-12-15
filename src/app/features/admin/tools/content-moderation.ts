import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Modal } from '@shared/components/modal/modal';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { ToastService } from '@shared/components/toast/toast.service';

type Status = 'pending' | 'approved' | 'corrected' | 'dismissed';
type Kind = 'formula' | 'syllabus' | 'hallucination';
interface Item {
  id: string; kind: Kind; source: string; minutes: number; prompt: string; before: string; flagged: string; after: string;
  reporter: string; reporterKey: string | null; status: Status;
}

const TABS: Status[] = ['pending', 'approved', 'corrected', 'dismissed'];
const KIND_TONE: Record<Kind, string> = { formula: 'danger', syllabus: 'warning', hallucination: 'danger' };
const SOURCE = "Physics Grade 10 · Ch. 2: Newton's Laws";

/** Stitch: "Content Moderation · AI Answers": KPIs, status tabs, flagged answer cards (approve / edit & correct / disable citation), export log. */
@Component({
  selector: 'app-admin-content-moderation',
  imports: [Button, Icon, Modal, StatCard, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.moderation'">
      <header class="cp-head">
        <div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton variant="outline" type="button" (click)="exportLog()"><app-icon name="download" [size]="18" />{{ t('export') }}</button></div>
      </header>

      <section class="cp-kpis kpis" [attr.aria-label]="t('kpi.label')">
        <app-stat-card icon="alert" tone="danger" [label]="t('kpi.flagged')" value="12" [trend]="t('kpi.last7')" />
        <app-stat-card icon="timer" tone="warning" [label]="t('kpi.pending')" [value]="count('pending') + 2" [trend]="t('kpi.action')" />
        <app-stat-card icon="shield" tone="success" [label]="t('kpi.accuracy')" value="99.2%" [trend]="t('kpi.accuracyTrend')" />
        <app-stat-card icon="activity" tone="primary" [label]="t('kpi.time')" value="14m" [trend]="t('kpi.target')" />
      </section>

      <section class="bar">
        <div class="tabs-row" role="tablist" [attr.aria-label]="t('filters')">
          @for (s of tabs; track s) {
            <button type="button" role="tab" class="tb" [class.is-active]="tab() === s" [attr.aria-selected]="tab() === s" (click)="tab.set(s)">{{ t('tabs.' + s) }}@if (s === 'pending') { ({{ count('pending') + 2 }}) }</button>
          }
        </div>
        <div class="sort"><app-icon name="filter" [size]="18" /><span>{{ t('sorted') }} <strong>{{ t('newest') }}</strong></span></div>
      </section>

      <section class="queue" [attr.aria-label]="t('queue')">
        @for (it of shown(); track it.id) {
          <article class="card card-it">
            <div class="top">
              <div class="top__chips"><span class="chip" [class]="'chip tone-' + tone[it.kind]">{{ t('kinds.' + it.kind) }}</span><span class="chip chip--plain"><app-icon name="book-open" [size]="15" />{{ it.source }}</span></div>
              <span class="cp-meta">{{ t('flaggedAgo', { when: ago(it.minutes) }) }} · ID {{ it.id }}</span>
            </div>
            <div class="grid">
              <div class="prompt"><div class="lbl"><app-icon name="user" [size]="18" />{{ t('prompt') }}</div><p dir="auto">"{{ it.prompt }}"</p></div>
              <div class="answer">
                <div class="answer__head"><div class="lbl"><app-icon name="sparkle" [size]="18" />{{ t('response') }}</div>@if (!citationOff().has(it.id)) { <span class="chip tone-primary"><app-icon name="bookmark" [size]="14" />{{ t('cited', { p: 42 }) }}</span> } @else { <span class="chip tone-neutral"><app-icon name="close" [size]="14" />{{ t('citationOff') }}</span> }</div>
                <p dir="auto">{{ it.before }} <mark [class]="it.status === 'corrected' ? 'mk mk--ok' : 'mk mk--' + tone[it.kind]">{{ it.flagged }}</mark> {{ it.after }}</p>
              </div>
            </div>
            <div class="foot">
              <span class="cp-meta">{{ t('reportedBy') }} <strong>{{ it.reporterKey ? t('reporters.' + it.reporterKey) : it.reporter }}</strong></span>
              @if (it.status === 'pending') {
                <div class="acts">
                  <button appButton variant="success" class="approve" type="button" (click)="setStatus(it.id, 'approved', t('toast.approved'))"><app-icon name="check-circle" [size]="18" />{{ t('approve') }}</button>
                  <button appButton type="button" (click)="openEdit(it)"><app-icon name="pencil" [size]="18" />{{ t('edit') }}</button>
                  <button appButton variant="ghost" class="dis" type="button" (click)="disableCitation(it.id, t('toast.citation'))"><app-icon name="eye-off" [size]="18" />{{ t('disable') }}</button>
                </div>
              } @else { <span class="chip" [class]="'chip tone-' + (it.status === 'dismissed' ? 'neutral' : 'success')">{{ t('tabs.' + it.status) }}</span> }
            </div>
          </article>
        } @empty {
          <div class="card empty-card"><span class="empty-ic"><app-icon name="mail" [size]="24" /></span><h3 class="card__title">{{ t('emptyTitle') }}</h3><p class="cp-meta">{{ t('empty') }}</p></div>
        }
      </section>

      <app-modal [(open)]="modalOpen" [heading]="t('modal.title')" [closeLabel]="t('modal.cancel')" width="576px">
        <p class="cp-meta" [innerHTML]="t('modal.text')"></p>
        <textarea class="input" rows="4" [attr.aria-label]="t('modal.title')" [value]="draft()" (input)="draft.set($any($event.target).value)"></textarea>
        <ng-container modalFooter>
          <button appButton variant="ghost" type="button" (click)="modalOpen.set(false)">{{ t('modal.cancel') }}</button>
          <button appButton type="button" [disabled]="!draft().trim()" (click)="saveCorrection(t('toast.corrected'))">{{ t('modal.save') }}</button>
        </ng-container>
      </app-modal>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; @container page (width < 1000px) { grid-template-columns: repeat(2, minmax(0, 1fr)); } @container page (width < 560px) { grid-template-columns: 1fr; } }
    .bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 12px; border-bottom: 1px solid var(--color-border); }
    .tabs-row { display: flex; gap: 8px; overflow-x: auto; }
    .tb { padding: 8px 16px; border: 0; border-radius: var(--radius-input); background: none; color: var(--color-text-muted); font: inherit; font-size: 14px; font-weight: 500; white-space: nowrap; cursor: pointer; &:hover { background: var(--color-surface-muted); color: var(--color-text); } &.is-active { background: var(--color-primary); color: #fff; box-shadow: 0 1px 2px rgb(15 23 42 / 12%); } }
    .sort { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--color-text-muted); strong { font-weight: 500; color: var(--color-text); } }
    .queue { display: flex; flex-direction: column; gap: 20px; }
    .card-it { gap: 20px; padding: 24px; }
    .top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
    .top__chips { display: flex; flex-wrap: wrap; gap: 10px; }
    .chip--plain { background: var(--color-surface-muted); color: var(--color-text-muted); gap: 6px; app-icon { color: var(--color-primary); } }
    .grid { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 8fr); gap: 16px; @container page (width < 900px) { grid-template-columns: minmax(0, 1fr); } }
    .prompt, .answer { display: flex; flex-direction: column; gap: 10px; padding: 16px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); }
    .prompt { background: var(--color-surface-muted); }
    .answer__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .lbl { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 500; color: var(--color-text-muted); app-icon { color: var(--color-primary); } }
    p { margin: 0; font-size: 14px; line-height: 1.6; color: var(--color-text); }
    .mk { padding: 2px 6px; border-radius: 4px; font-weight: 500; }
    .mk--danger { background: var(--color-danger-soft, #fee2e2); color: var(--color-danger, #b91c1c); }
    .mk--warning { background: var(--color-warning-soft, #fef3c7); color: var(--color-warning-strong, #92400e); }
    .mk--ok { background: var(--color-success-soft, #d1fae5); color: var(--color-success-strong, #065f46); }
    .foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-top: 8px; padding-top: 16px; border-top: 1px solid var(--color-border); strong { font-weight: 500; color: var(--color-text); } }
    .acts .approve.approve { background: var(--color-success-soft, #d1fae5); color: var(--color-success-strong, #065f46); }
    .acts .dis.dis { background: var(--color-surface-muted); color: var(--color-text-muted); }
    .acts { display: flex; flex-wrap: wrap; gap: 10px; }
    .empty-card { align-items: center; gap: 12px; padding: 40px; text-align: center; }
    .empty-ic { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--color-surface-muted); color: var(--color-text-muted); }
  `,
})
export class ContentModeration {
  private readonly toast = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  protected readonly tabs = TABS; protected readonly tone = KIND_TONE;
  protected readonly tab = signal<Status>('pending');
  protected readonly modalOpen = signal(false); protected readonly draft = signal(''); private editId = '';
  protected readonly citationOff = signal<ReadonlySet<string>>(new Set());
  protected readonly items = signal<Item[]>([
    { id: '#AI-4092', kind: 'formula', source: SOURCE, minutes: 12, prompt: 'How do I calculate the net force acting on a 5 kg block accelerating at 3 m/s²?', before: "According to Newton's Second Law of Motion, the net force is determined by the relationship between mass and acceleration.", flagged: 'To find the net force, divide mass by acceleration (F = m / a), which gives 5 / 3 = 1.67 N.', after: 'Always ensure your units are in kilograms and meters per second squared.', reporter: 'Educator (Dr. Sarah M.)', reporterKey: null, status: 'pending' },
    { id: '#AI-4089', kind: 'syllabus', source: SOURCE, minutes: 38, prompt: 'Why do objects stay at rest unless a force acts on them?', before: "This property is called inertia, which is described in Newton's First Law.", flagged: "In relativistic mechanics, inertia is derived from the stress-energy tensor in curved spacetime using Einstein's field equations.", after: 'For everyday objects, this simply means they resist changes to their state of motion.', reporter: '', reporterKey: 'guard', status: 'pending' },
    { id: '#AI-4085', kind: 'hallucination', source: SOURCE, minutes: 60, prompt: 'What does Figure 2.4 in the textbook illustrate about action-reaction pairs?', before: "Newton's Third Law states that for every action, there is an equal and opposite reaction.", flagged: 'Figure 2.4 on page 42 shows a submarine descending into the Mariana Trench to demonstrate buoyant force.', after: 'In reality, action-reaction pairs always act on two different objects.', reporter: 'Student (Grade 10)', reporterKey: null, status: 'pending' },
  ]);
  protected readonly shown = computed(() => this.items().filter((i) => i.status === this.tab()));
  protected count(s: Status): number { return this.items().filter((i) => i.status === s).length; }

  protected ago(min: number): string {
    const f = new Intl.RelativeTimeFormat(this.transloco.getActiveLang(), { numeric: 'auto' });
    return min < 60 ? f.format(-min, 'minute') : f.format(-Math.round(min / 60), 'hour');
  }
  protected setStatus(id: string, status: Status, message: string): void { this.items.update((l) => l.map((i) => (i.id === id ? { ...i, status } : i))); this.toast.show(message); }
  protected disableCitation(id: string, message: string): void { this.citationOff.update((s) => new Set(s).add(id)); this.setStatus(id, 'dismissed', message); }
  protected openEdit(it: Item): void { this.editId = it.id; this.draft.set(it.flagged); this.modalOpen.set(true); }
  protected saveCorrection(message: string): void {
    const text = this.draft().trim(); if (!text) return;
    this.items.update((l) => l.map((i) => (i.id === this.editId ? { ...i, flagged: text, status: 'corrected' } : i)));
    this.modalOpen.set(false); this.toast.show(message);
  }
  protected exportLog(): void {
    const rows = this.items().map((i) => [i.id, i.kind, i.source, i.status, i.prompt, `${i.before} ${i.flagged} ${i.after}`].map((c) => `"${c.replace(/"/g, '""')}"`).join(','));
    const url = URL.createObjectURL(new Blob([['id,type,source,status,prompt,response', ...rows].join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'moderation-log.csv'; a.click(); URL.revokeObjectURL(url);
  }
}
