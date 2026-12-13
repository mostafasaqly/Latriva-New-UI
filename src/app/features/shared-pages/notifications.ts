import { ChangeDetectionStrategy, Component, computed, signal, inject } from '@angular/core';
import { ConfirmService } from '@shared/components/toast/confirm.service';
import { ToastService } from '@shared/components/toast/toast.service';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { Tabs } from '@shared/components/tabs/tabs';

type Kind = 'academic' | 'billing' | 'system';
interface Note { id: number; kind: Kind; title: string; text: string; when: string; read: boolean }
const ICON: Record<Kind, IconName> = { academic: 'book-open', billing: 'card', system: 'bell' };
const TONE: Record<Kind, string> = { academic: 'primary', billing: 'warning', system: 'neutral' };
const DATA: Note[] = [
  { id: 1, kind: 'academic', title: 'New quiz results are ready', text: 'Your Physics quiz was graded: 88%.', when: '10 min ago', read: false },
  { id: 2, kind: 'academic', title: 'Daily review is waiting', text: '12 cards are due today.', when: '2 hours ago', read: false },
  { id: 3, kind: 'billing', title: 'Payment received', text: 'Thank you! Your invoice INV-2026-010 was paid.', when: 'Yesterday', read: true },
  { id: 4, kind: 'system', title: 'Scheduled maintenance', text: 'Latriva will be unavailable Friday 02:00–03:00.', when: '2 days ago', read: true },
];

/** Stitch: "Notifications": one inbox for every role, filterable by kind. */
@Component({
  selector: 'app-notifications',
  imports: [Button, Icon, Tabs, TranslocoDirective],
  providers: [provideTranslocoScope('pages')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'pages.notifications'">
      <header class="cp-head"><div><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></div>
        <div class="cp-head__actions"><button appButton variant="outline" type="button" [disabled]="!unread()" (click)="markAll()"><app-icon name="check" [size]="18" />{{ t('markAll') }}</button></div></header>
      <app-tabs [items]="tabItems(t)" [(value)]="tab" [label]="t('title')" controls="nt-list" />
      <ul id="nt-list" role="tabpanel" class="cp-stack list">
        @for (n of shown(); track n.id) {
          <li class="card cp-card item" [class.is-unread]="!n.read"><span class="icon-tile" [class]="'tone-' + tone[n.kind]"><app-icon [name]="icon[n.kind]" [size]="20" /></span>
            <div class="cp-row__main"><p class="cp-title">{{ n.title }}</p><p class="cp-muted">{{ n.text }}</p><p class="cp-meta">{{ n.when }}</p></div>
            @if (!n.read) { <button type="button" class="row-action" [attr.aria-label]="t('markRead')" (click)="read(n.id)"><app-icon name="check" [size]="14" /></button> }
            <button type="button" class="row-action row-action--danger" [attr.aria-label]="t('delete')" (click)="remove(n.id)"><app-icon name="trash" [size]="14" /></button></li>
        } @empty { <li class="card cp-empty">{{ t('empty') }}</li> }
      </ul>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; gap: 12px; } .item { flex-direction: row; align-items: center; gap: 16px; }
    .item.is-unread { border-inline-start: 4px solid var(--color-primary); }
  `,
})
export class Notifications {
  private readonly toast = inject(ToastService);
  protected readonly icon = ICON; protected readonly tone = TONE;
  protected readonly tab = signal<string>('all'); protected readonly items = signal(DATA);
  protected readonly unread = computed(() => this.items().filter((n) => !n.read).length);
  protected readonly shown = computed(() => this.items().filter((n) => this.tab() === 'all' || (this.tab() === 'unread' ? !n.read : n.kind === this.tab())));
  protected tabItems(t: (k: string) => string) { return ['all', 'unread', 'academic', 'billing', 'system'].map((value) => ({ value, label: t('tabs.' + value), count: value === 'unread' ? this.unread() : undefined })); }
  protected read(id: number): void { this.items.update((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n))); }
  protected markAll(): void { this.items.update((l) => l.map((n) => ({ ...n, read: true }))); }
  protected remove(id: number): void {
    this.items.update((l) => l.filter((n) => n.id !== id));
    this.toast.deleted();
  }
}
