import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

const KEYS = ['start', 'link', 'plan', 'ai', 'password', 'grades'];

/** Stitch: "Help Center" / "Help & FAQ": searchable questions plus a way to contact support. */
@Component({
  selector: 'app-help',
  imports: [Button, Icon, TranslocoDirective],
  providers: [provideTranslocoScope('pages')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'pages.help'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <div class="search-field"><app-icon name="search" [size]="18" /><input class="input" type="search" [placeholder]="t('search')" [attr.aria-label]="t('search')" (input)="q.set($any($event.target).value)" /></div>
      <div class="cp-split" style="--cp-side: 380px">
      <ul class="cp-stack list">
        @for (k of keys(t); track k) {
          <li class="card cp-card"><button type="button" class="q" [attr.aria-expanded]="open() === k" (click)="open.set(open() === k ? '' : k)"><span class="cp-title cp-row__main">{{ t('faq.' + k + '.q') }}</span><app-icon [name]="open() === k ? 'chevron-up' : 'chevron-down'" [size]="18" /></button>
            @if (open() === k) { <p class="cp-muted">{{ t('faq.' + k + '.a') }}</p> }</li>
        } @empty { <li class="card cp-empty">{{ t('empty') }}</li> }
      </ul>
      <section class="card cp-card contact"><span class="icon-tile tone-primary"><app-icon name="mail" [size]="20" /></span><div class="cp-row__main"><h2 class="card__title">{{ t('contactTitle') }}</h2><p class="cp-muted">{{ t('contactText') }}</p></div><a appButton href="mailto:support@latriva.app">{{ t('contact') }}</a></section>
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; gap: 12px; }
    .q { display: flex; align-items: center; gap: 12px; width: 100%; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
    .contact { align-items: flex-start; }
  `,
})
export class Help {
  protected readonly q = signal(''); protected readonly open = signal('start');
  private readonly all = KEYS;
  protected keys(t: (k: string) => string): string[] {
    const q = this.q().trim().toLowerCase();
    return this.all.filter((k) => !q || (t('faq.' + k + '.q') + ' ' + t('faq.' + k + '.a')).toLowerCase().includes(q));
  }
}
