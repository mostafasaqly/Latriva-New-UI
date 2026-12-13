import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';

const KEYS = ['welcome', 'reset', 'weekly', 'invoice', 'linkRequest'];
const BODY: Record<string, string> = {
  welcome: 'Hi {{name}},\n\nWelcome to Latriva! Your account is ready.', reset: 'Hi {{name}},\n\nUse this link to reset your password: {{link}}',
  weekly: 'Hi {{name}},\n\nHere is the weekly summary for {{child}}.', invoice: 'Hi {{name}},\n\nYour invoice {{invoice}} is attached.', linkRequest: 'Hi {{name}},\n\n{{child}} would like to link to your account.',
};

/** Stitch: "Email & Notification Templates": edit subject and body per event. */
@Component({
  selector: 'app-admin-email-templates',
  imports: [Button, Icon, TranslocoDirective],
  providers: [provideTranslocoScope('admin')],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t; prefix: 'admin.templates'">
      <header><h1 class="page-intro__title">{{ t('title') }}</h1><p class="page-intro__text">{{ t('subtitle') }}</p></header>
      <div class="cp-split" style="--cp-side: 300px">
        <ul class="cp-stack list">@for (k of keys; track k) { <li><button type="button" class="card cp-card item" [class.is-active]="k === key()" (click)="pick(k)"><app-icon name="mail" [size]="18" /><span class="cp-title">{{ t('names.' + k) }}</span></button></li> }</ul>
        <section class="card cp-card"><h2 class="card__title">{{ t('names.' + key()) }}</h2>
          <div><label class="label" for="et-s">{{ t('subject') }}</label><input id="et-s" class="input" [value]="subject()" (input)="subject.set($any($event.target).value)" /></div>
          <div><label class="label" for="et-b">{{ t('body') }}</label><textarea id="et-b" class="input" rows="8" [value]="body()" (input)="body.set($any($event.target).value)"></textarea></div>
          <p class="cp-meta">{{ t('variables') }}</p>
          <div class="cp-row"><button appButton variant="outline" type="button" (click)="preview.set(!preview())">{{ t('preview') }}</button><button appButton type="button" (click)="saved.set(true)"><app-icon name="check" [size]="16" />{{ t('save') }}</button>@if (saved()) { <span class="chip tone-success" role="status">{{ t('saved') }}</span> }</div>
          @if (preview()) { <pre class="pv">{{ rendered() }}</pre> }
        </section>
      </div>
    </ng-container>`,
  styles: `
    :host { display: flex; flex-direction: column; gap: 24px; container: page / inline-size; }
    .list { margin: 0; padding: 0; list-style: none; gap: 8px; }
    .item { display: flex; align-items: center; gap: 10px; width: 100%; cursor: pointer; font: inherit; color: inherit; text-align: start; } .item.is-active { border-color: var(--color-primary); }
    .pv { margin: 0; padding: 16px; border-radius: var(--radius-lg); background: var(--color-surface-muted); white-space: pre-wrap; font: inherit; }
  `,
})
export class EmailTemplates {
  protected readonly keys = KEYS; protected readonly key = signal('welcome'); protected readonly preview = signal(false); protected readonly saved = signal(false);
  protected readonly subject = signal('Welcome to Latriva'); protected readonly body = signal(BODY['welcome']);
  protected readonly rendered = computed(() => this.body().replace(/\{\{name\}\}/g, 'Omar').replace(/\{\{child\}\}/g, 'Layla').replace(/\{\{link\}\}/g, 'https://latriva.app/r/…').replace(/\{\{invoice\}\}/g, 'INV-2026-010'));
  protected pick(k: string): void { this.key.set(k); this.body.set(BODY[k]); this.saved.set(false); this.preview.set(false); }
}
