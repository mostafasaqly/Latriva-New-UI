import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { filter } from 'rxjs';
import { AuthService } from '@core/auth/auth.service';
import { Role, ROLE_HOME } from '@core/auth/role';
import { SubscriptionService } from '@core/data/subscription.service';
import { NavBadges } from '@core/navigation/nav-badges';
import { NAV_BY_ROLE } from '@core/navigation/nav.config';
import { BrandLogo } from '@shared/components/brand-logo/brand-logo';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { LanguageSwitch } from '@shared/components/language-switch/language-switch';
import { injectIsDown } from '@shared/utils/media-query';
import { AccountMenu } from './account-menu';
import { NotificationsMenu } from './notifications-menu';
import { ShellSearch } from './shell-search';

/**
 * Signed-in layout shared by every role: sidebar + topbar + page.
 * The role comes from the route (`data.role`, set by `roleRoutes`), the nav from NAV_BY_ROLE.
 */
@Component({
  selector: 'app-app-shell',
  imports: [
    TranslocoDirective,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    BrandLogo,
    Button,
    Icon,
    LanguageSwitch,
    AccountMenu,
    NotificationsMenu,
    ShellSearch,
  ],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'closeSidebar()' },
})
export class AppShell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly role: Role = inject(ActivatedRoute).snapshot.data['role'];
  protected readonly home = ROLE_HOME[this.role];
  protected readonly nav = NAV_BY_ROLE[this.role];

  protected readonly badges = inject(NavBadges);
  /** Plan named on the sidebar card (students only). */
  protected readonly plan = inject(SubscriptionService).current;

  /** Below `md` the sidebar becomes an off-canvas drawer. */
  protected readonly isCompact = injectIsDown('md');
  protected readonly sidebarOpen = signal(false);

  constructor() {
    // Close the drawer after navigating and when the screen grows back to desktop.
    const navigated = toSignal(this.router.events.pipe(filter((e) => e instanceof NavigationEnd)));
    effect(() => {
      navigated();
      this.isCompact();
      this.sidebarOpen.set(false);
    });
  }

  protected toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  protected closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  protected signOut(): void {
    this.auth.signOut();
    void this.router.navigateByUrl('/login');
  }
}
