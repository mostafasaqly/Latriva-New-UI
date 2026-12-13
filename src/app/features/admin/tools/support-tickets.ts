import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Tabs } from '@shared/components/tabs/tabs';

type Status = 'open' | 'pending' | 'resolved';
interface Ticket { id: number; subject: string; from: string; role: string; priority: 'high' | 'medium' | 'low'; status: Status; when: string; body: string }
const DATA: Ticket[] = [
  { id: 1041, subject: 'Cannot access Chemistry book', from: 'Nour El-Din', role: 'student', priority: 'high', status: 'open', when: '10 min ago', body: 'The Advanced Chemistry book shows as locked even though my class was assigned the book.' },
  { id: 1040, subject: 'Invoice shows the wrong amount', from: 'Mr. Hassan', role: 'parent', priority: 'medium', status: 'pending', when: '2 hours ago', body: 'My last invoice charged $29 while I am on the free plan for one child.' },
  { id: 1039, subject: 'Grades not syncing in Gradebook', from: 'Sara Mansour', role: 'teacher', priority: 'medium', status: 'open', when: 'Yesterday', body: 'Quiz 2 scores are missing for half of the Physics A students.' },
  { id: 1038, subject: 'Change my email address', from: 'Youssef Adel', role: 'student', priority: 'low', status: 'resolved', when: '2 days ago', body: 'Please update my email to the new school address.' },
];
const PTONE = { high: 'danger', medium: 'warning', low: 'neutral' } as const;

/** Stitch: "Support Tickets": triage queue with a detail pane and a reply box. */
@Component({
  selector: 'app-admin-support-tickets',
  imports: [Avatar, Button, Icon, Tabs, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.tickets'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <app-tabs [items]="tabItems(t)" [(value)]="tab" [label]="t('title')" controls="tk-list" />
      <div class="cp-split" style="--cp-side: 440px">
        <ul id="tk-list" role="tabpanel" class="cp-stack list">@for (k of shown(); track k.id) {
          <li><button type="button" class="card cp-card item" [class.is-active]="k.id === openId()" (click)="openId.set(k.id)"><span class="cp-row"><span class="chip" [class]="'tone-' + ptone[k.priority]">{{ t('priority.' + k.priority) }}</span><span class="cp-meta end">#{{ k.id }} · {{ k.when }}</span></span><strong class="cp-title">{{ k.subject }}</strong><span class="cp-meta">{{ k.from }} · {{ t('roles.' + k.role) }}</span></button></li>
        } @empty { <li class="card cp-empty">{{ t('empty') }}</li> }</ul>
        @if (current(); as k) {
          <section class="card cp-card"><div class="cp-row"><app-avatar [name]="k.from" /><div class="cp-row__main"><p class="cp-title">{{ k.from }}</p><p class="cp-meta">{{ t('roles.' + k.role) }}</p></div><span class="chip" [class]="k.status === 'resolved' ? 'tone-success' : 'tone-primary'">{{ t('status.' + k.status) }}</span></div>
            <h2 class="card__title">{{ k.subject }}</h2><p class="cp-muted">{{ k.body }}</p>
            <label class="label" for="tk-r">{{ t('reply') }}</label><textarea #r id="tk-r" class="input" rows="4"></textarea>
            <div class="cp-row"><button appButton type="button" (click)="setStatus(k.id, 'pending'); r.value = ''"><app-icon name="send" [size]="16" />{{ t('send') }}</button><button appButton variant="success" type="button" (click)="setStatus(k.id, 'resolved')"><app-icon name="check" [size]="16" />{{ t('resolve') }}</button></div></section>
        }
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; gap: 12px; } .end { margin-inline-start: auto; }
    .item { display: flex; flex-direction: column; gap: 6px; width: 100%; text-align: start; cursor: pointer; font: inherit; color: inherit; } .item.is-active { border-color: var(--color-primary); }
  `,
})
export class SupportTickets {
  protected readonly ptone = PTONE;
  protected readonly tab = signal<string>('open'); protected readonly openId = signal(1041);
  protected readonly tickets = signal(DATA);
  protected readonly shown = computed(() => this.tickets().filter((k) => k.status === this.tab()));
  protected readonly current = computed(() => this.tickets().find((k) => k.id === this.openId()));
  protected tabItems(t: (k: string) => string) { return (['open', 'pending', 'resolved'] as Status[]).map((value) => ({ value, label: t('status.' + value), count: this.tickets().filter((k) => k.status === value).length })); }
  protected setStatus(id: number, status: Status): void { this.tickets.update((l) => l.map((k) => (k.id === id ? { ...k, status } : k))); }
}
