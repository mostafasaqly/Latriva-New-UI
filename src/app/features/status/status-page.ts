import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import { ROLE_HOME } from '@core/auth/role';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';

type Kind = 'forbidden' | 'expired' | 'server' | 'offline';
const ICON: Record<Kind, IconName> = { forbidden: 'lock', expired: 'card', server: 'alert', offline: 'globe' };

/** One screen for the special states: access denied, expired plan, server error and offline. `data.kind` picks it. */
@Component({
  selector: 'app-status-page',
  imports: [Button, Icon, RouterLink, TranslocoDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main *transloco="let t; prefix: 'status'" class="wrap">
      <span class="icon"><app-icon [name]="icon" [size]="32" /></span>
      <h1 class="title">{{ t(kind + '.title') }}</h1>
      <p class="text">{{ t(kind + '.text') }}</p>
      <div class="actions">
        @if (kind === 'server' || kind === 'offline') { <button appButton type="button" (click)="reload()">{{ t('retry') }}</button> }
        @if (kind === 'expired') { <a appButton [routerLink]="[home, 'subscription']">{{ t('expired.cta') }}</a> }
        <a appButton variant="outline" [routerLink]="home">{{ t('home') }}</a>
      </div>
    </main>`,
  styles: `
    .wrap { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; min-height: 100dvh; padding: 24px; text-align: center; background: var(--color-page); }
    .icon { display: grid; place-items: center; width: 72px; height: 72px; border-radius: 50%; background: var(--color-primary-soft); color: var(--color-primary); }
    .title { margin: 8px 0 0; font-size: 28px; color: var(--color-text); } .text { max-width: 44ch; margin: 0 0 12px; color: var(--color-text-muted); }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
  `,
})
export class StatusPage {
  protected readonly kind = inject(ActivatedRoute).snapshot.data['kind'] as Kind;
  protected readonly icon = ICON[this.kind];
  private readonly role = inject(AuthService).role();
  protected readonly home = this.role ? ROLE_HOME[this.role] : '/';
  protected reload(): void { location.reload(); }
}
