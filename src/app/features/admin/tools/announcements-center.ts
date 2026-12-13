import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Select, SelectOption } from '@shared/components/select/select';

interface Item { id: number; title: string; text: string; audience: string; when: string; status: 'sent' | 'scheduled' | 'draft' }
const TONE = { sent: 'success', scheduled: 'primary', draft: 'neutral' } as const;

/** Stitch: "Announcements Center": platform-wide messages by audience. */
@Component({
  selector: 'app-admin-announcements',
  imports: [Button, Icon, Select, SelectOption, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.announce'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <div class="cp-split" style="--cp-side: 420px">
        <section class="card cp-card"><h2 class="card__title">{{ t('compose') }}</h2>
          <div><span class="label" id="an-a">{{ t('audience') }}</span><app-select labelledBy="an-a" [value]="audience()" (valueChange)="audience.set($event)">@for (a of audiences; track a) { <app-option [value]="a">{{ t('audiences.' + a) }}</app-option> }</app-select></div>
          <div><label class="label" for="an-t">{{ t('titleLabel') }}</label><input id="an-t" class="input" [value]="title()" (input)="title.set($any($event.target).value)" /></div>
          <div><label class="label" for="an-m">{{ t('message') }}</label><textarea id="an-m" class="input" rows="5" [value]="text()" (input)="text.set($any($event.target).value)"></textarea></div>
          <div class="cp-row"><button appButton variant="outline" type="button" [disabled]="!title().trim()" (click)="add('draft')">{{ t('draft') }}</button><button appButton type="button" [disabled]="!title().trim() || !text().trim()" (click)="add('sent')"><app-icon name="send" [size]="16" />{{ t('send') }}</button></div>
        </section>
        <section class="cp-stack"><h2 class="card__title">{{ t('history') }}</h2>
          <ul class="cp-stack list">@for (i of items(); track i.id) { <li class="card cp-card"><div class="cp-row"><span class="chip tone-primary">{{ t('audiences.' + i.audience) }}</span><span class="chip" [class]="'tone-' + tone[i.status]">{{ t('status.' + i.status) }}</span><span class="cp-meta end">{{ i.when }}</span></div><h3 class="card__title">{{ i.title }}</h3><p class="cp-muted">{{ i.text }}</p></li> } @empty { <li class="card cp-empty">{{ t('empty') }}</li> }</ul></section>
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; gap: 16px; } .end { margin-inline-start: auto; }
  `,
})
export class AnnouncementsCenter {
  protected readonly tone = TONE; protected readonly audiences = ['all', 'students', 'teachers', 'parents'];
  protected readonly audience = signal('all'); protected readonly title = signal(''); protected readonly text = signal('');
  protected readonly items = signal<Item[]>([
    { id: 1, title: 'Scheduled maintenance this Friday', text: 'The platform will be unavailable between 02:00 and 03:00.', audience: 'all', when: '2026-12-12', status: 'sent' },
    { id: 2, title: 'New Weekly Reports for parents', text: 'Parents can now email weekly reports directly from the portal.', audience: 'parents', when: '2026-12-20', status: 'scheduled' },
  ]);
  protected add(status: 'sent' | 'draft'): void {
    this.items.update((l) => [{ id: Date.now(), title: this.title().trim(), text: this.text().trim(), audience: this.audience(), when: new Date().toISOString().slice(0, 10), status }, ...l]);
    this.title.set(''); this.text.set('');
  }
}
