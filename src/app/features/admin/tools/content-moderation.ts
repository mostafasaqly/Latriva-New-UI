import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Tabs } from '@shared/components/tabs/tabs';

type Status = 'pending' | 'approved' | 'removed';
interface Item { id: number; q: string; a: string; book: string; flag: 'inaccurate' | 'offtopic' | 'unsafe'; user: string; status: Status }
const DATA: Item[] = [
  { id: 1, q: 'What is the unit of force?', a: 'The unit of force is the joule (J).', book: 'Physics Fundamentals', flag: 'inaccurate', user: 'Student #2204', status: 'pending' },
  { id: 2, q: 'Who won the football match yesterday?', a: 'I do not have that information, but I can help with your Physics chapters.', book: 'Physics Fundamentals', flag: 'offtopic', user: 'Student #1177', status: 'pending' },
  { id: 3, q: 'Explain osmosis', a: 'Osmosis is the movement of water across a semi-permeable membrane from low to high solute concentration.', book: 'Cell Biology', flag: 'inaccurate', user: 'Student #3302', status: 'approved' },
];
const FLAG = { inaccurate: 'warning', offtopic: 'neutral', unsafe: 'danger' } as const;

/** Stitch: "Content Moderation (AI answers)": review answers students reported. */
@Component({
  selector: 'app-admin-moderation',
  imports: [Button, Icon, Tabs, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.moderation'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <app-tabs [items]="tabItems(t)" [(value)]="tab" [label]="t('title')" controls="mod-list" />
      <ul id="mod-list" role="tabpanel" class="cp-stack list">
        @for (i of shown(); track i.id) {
          <li class="card cp-card"><div class="cp-row"><span class="chip" [class]="'tone-' + flagTone[i.flag]">{{ t('flags.' + i.flag) }}</span><span class="cp-meta">{{ i.book }} · {{ i.user }}</span></div>
            <div><p class="cp-label">{{ t('question') }}</p><p class="cp-title">{{ i.q }}</p></div>
            <div class="answer"><p class="cp-label">{{ t('answer') }}</p><p>{{ i.a }}</p></div>
            @if (i.status === 'pending') { <div class="cp-row"><button appButton variant="success" size="sm" type="button" (click)="set(i.id, 'approved')"><app-icon name="check" [size]="16" />{{ t('approve') }}</button><button appButton variant="outline-danger" size="sm" type="button" (click)="set(i.id, 'removed')"><app-icon name="trash" [size]="16" />{{ t('remove') }}</button></div> }
          </li>
        } @empty { <li class="card cp-empty">{{ t('empty') }}</li> }
      </ul>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; gap: 16px; } .answer { padding: 14px 16px; border-radius: var(--radius-lg); background: var(--color-surface-muted); }
  `,
})
export class ContentModeration {
  protected readonly flagTone = FLAG; protected readonly tab = signal<string>('pending'); protected readonly items = signal(DATA);
  protected readonly shown = computed(() => this.items().filter((i) => i.status === this.tab()));
  protected tabItems(t: (k: string) => string) { return (['pending', 'approved', 'removed'] as Status[]).map((value) => ({ value, label: t('tabs.' + value), count: this.items().filter((i) => i.status === value).length })); }
  protected set(id: number, status: Status): void { this.items.update((l) => l.map((i) => (i.id === id ? { ...i, status } : i))); }
}
