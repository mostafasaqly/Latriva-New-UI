import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import { ROLE_HOME, Role } from '@core/auth/role';
import { Icon } from '@shared/components/icon/icon';

/** Topbar profile (avatar + name, as in Stitch) that opens a small menu: the account, Settings and Sign out. */
@Component({
  selector: 'app-account-menu',
  imports: [TranslocoDirective, RouterLink, Icon],
  template: `
    <ng-container *transloco="let t">
      <button
        type="button"
        class="trigger"
        aria-haspopup="menu"
        aria-controls="account-menu"
        [attr.aria-expanded]="open()"
        [attr.aria-label]="t('shell.accountMenu')"
        (click)="open.set(!open())"
      >
        <span class="avatar" aria-hidden="true">{{ initial() }}</span>
        <span class="name">{{ firstName() }}</span>
      </button>

      @if (open()) {
        <div class="menu" id="account-menu" role="menu">
          <div class="who">
            <span class="who__name">{{ user()?.name }}</span>
            <span class="who__meta">{{ user()?.email }} · {{ t('roles.' + role()) }}</span>
          </div>
          <a
            class="item"
            role="menuitem"
            [routerLink]="[home(), 'settings']"
            (click)="open.set(false)"
          >
            <app-icon name="settings" [size]="16" />
            {{ t('nav.settings') }}
          </a>
          <button type="button" class="item item--danger" role="menuitem" (click)="signOut.emit()">
            <app-icon class="flip-rtl" name="logout" [size]="16" />
            {{ t('shell.signOut') }}
          </button>
        </div>
      }
    </ng-container>
  `,
  styles: `
    @use 'breakpoints' as bp;
    @use 'mixins' as mx;

    :host {
      position: relative;
      display: block;
    }

    .trigger {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 2px;
      padding-inline-start: 4px;
      border-radius: var(--radius-pill);

      &:focus-visible {
        outline: none;
        box-shadow: var(--ring-focus);
      }
    }

    .avatar {
      @include mx.type(xs, semibold);
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      border-radius: var(--radius-pill);
      background: var(--color-primary);
      box-shadow: 0 0 0 2px var(--color-primary-soft);
      color: var(--color-text-inverse);
    }

    .name {
      @include mx.type(sm, semibold);
      color: var(--color-text-strong);

      @include bp.down(sm) {
        display: none;
      }
    }

    .menu {
      position: absolute;
      top: calc(100% + 8px);
      inset-inline-end: 0;
      z-index: 1;
      min-width: 220px;
      padding: 6px;
      border: 1px solid var(--color-border-subtle);
      border-radius: var(--radius-md);
      background: var(--color-surface);
      box-shadow: var(--shadow-lg);
    }

    .who {
      display: flex;
      flex-direction: column;
      margin-bottom: 6px;
      padding: 8px 10px 10px;
      border-bottom: 1px solid var(--color-border-subtle);
    }

    .who__name {
      @include mx.type(sm, semibold);
      color: var(--color-text);
    }

    .who__meta {
      @include mx.type(2xs);
      overflow-wrap: anywhere;
      color: var(--color-text-muted);
    }

    .item {
      @include mx.type(sm, medium);
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      text-align: start;
      color: var(--color-text-secondary);

      &:hover,
      &:focus-visible {
        outline: none;
        background: var(--color-surface-muted);
        color: var(--color-danger-strong);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'open.set(false)',
    '(document:click)': 'closeOnOutsideClick($event)',
  },
})
export class AccountMenu {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly role = input.required<Role>();
  readonly signOut = output();

  protected readonly user = inject(AuthService).user;
  protected readonly initial = computed(() => this.user()?.name.charAt(0).toUpperCase() ?? '?');
  protected readonly firstName = computed(() => this.user()?.name.split(' ')[0] ?? '');
  protected readonly open = signal(false);
  protected readonly home = computed(() => ROLE_HOME[this.role()]);

  protected closeOnOutsideClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node))
      this.open.set(false);
  }
}
