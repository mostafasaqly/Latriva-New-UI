import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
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
import { NAV_BY_ROLE, NavItem } from '@core/navigation/nav.config';
import { BrandLogo } from '@shared/components/brand-logo/brand-logo';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { PageSkeleton } from '@shared/components/skeleton/page-skeleton';
import { LanguageSwitch } from '@shared/components/language-switch/language-switch';
import { injectIsDown } from '@shared/utils/media-query';
import { AccountMenu } from './account-menu';
import { NotificationsMenu } from './notifications-menu';
import { ShellSearch } from './shell-search';

/**
 * Signed-in layout shared by every role: sidebar + topbar + page.
 * The role comes from the route (`data.role`, set by `roleRoutes`), the nav from NAV_BY_ROLE.
 */
const COLLAPSED_KEY = 'latriva.nav.collapsed';
function readCollapsed(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(COLLAPSED_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((k) => typeof k === 'string') : [];
  } catch {
    return [];
  }
}

@Component({
  selector: 'app-app-shell',
  imports: [
    PageSkeleton,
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
  /** The nav split into its sections, in order (a new section starts where `group` changes). */
  protected readonly sections = this.nav.reduce<{ key: string; items: NavItem[] }[]>((all, item) => {
    const last = all.at(-1);
    if (last?.key === item.group) last.items.push(item);
    else all.push({ key: item.group, items: [item] });
    return all;
  }, []);

  protected readonly badges = inject(NavBadges);
  /** Plan named on the sidebar card (students only). */
  protected readonly plan = inject(SubscriptionService).current;

  /** Below `md` the sidebar becomes an off-canvas drawer. */
  protected readonly isCompact = injectIsDown('md');
  protected readonly sidebarOpen = signal(false);
  /** True while a page is being loaded (its code is lazy), so the content area can show a placeholder. */
  protected readonly navigating = signal(false);

  /** Sections the user folded away; remembered between visits. */
  private readonly collapsed = signal<readonly string[]>(readCollapsed());
  protected isCollapsed(key: string): boolean {
    return this.collapsed().includes(key);
  }
  protected toggleSection(key: string): void {
    const next = this.isCollapsed(key) ? this.collapsed().filter((k) => k !== key) : [...this.collapsed(), key];
    this.collapsed.set(next);
    try {
      localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable: the choice just lasts for this visit */
    }
  }

  constructor() {
    // Show the placeholder only when loading takes a moment, so quick navigations don't flicker.
    let timer: ReturnType<typeof setTimeout> | undefined;
    this.router.events.pipe(takeUntilDestroyed()).subscribe((e) => {
      if (e instanceof NavigationStart) {
        clearTimeout(timer);
        timer = setTimeout(() => this.navigating.set(true), 150);
      } else if (e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError) {
        clearTimeout(timer);
        this.navigating.set(false);
      }
    });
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
