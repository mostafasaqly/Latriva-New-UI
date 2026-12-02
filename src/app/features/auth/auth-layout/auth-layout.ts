import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { provideTranslocoScope, TranslocoDirective, translateSignal } from '@jsverse/transloco';
import { BrandLogo } from '@shared/components/brand-logo/brand-logo';
import { LanguageSwitch } from '@shared/components/language-switch/language-switch';
import { Segmented, SegmentedItem } from '@shared/components/segmented/segmented';
import { AuthIllustration } from './auth-illustration';

/** Which brand-panel copy a page shows (`panel.<key>.*` in the auth scope), from route data `authPanel`. */
export type AuthPanel = 'login' | 'signUp';

/**
 * Shared frame of Log in and Sign up (Stitch: "Log in & Sign up", "Sign Up").
 * Routed layout, so switching tabs keeps the brand panel in place.
 * Below the `md` breakpoint the brand panel is hidden and the form comes first.
 */
@Component({
  selector: 'app-auth-layout',
  imports: [
    RouterOutlet,
    TranslocoDirective,
    BrandLogo,
    LanguageSwitch,
    Segmented,
    AuthIllustration,
  ],
  // Texts in public/i18n/auth/<lang>.json.
  providers: [provideTranslocoScope('auth')],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayout {
  private readonly router = inject(Router);

  /** Route data of the page in the outlet (authPanel, authTabs). */
  private readonly page = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => deepestData(this.router.routerState.snapshot.root)),
    ),
    { requireSync: true },
  );

  protected readonly panel = computed<AuthPanel>(() =>
    this.page()['authPanel'] === 'login' ? 'login' : 'signUp',
  );
  /** Log in / Sign up tabs; hidden on side pages such as Forgot password (authTabs: false). */
  protected readonly showTabs = computed(() => this.page()['authTabs'] !== false);

  protected readonly tags = ['quizzes', 'chat', 'flashcards', 'reviews'];
  protected readonly year = new Date().getFullYear();

  // Keys are relative to the `auth` scope provided above.
  private readonly loginLabel = translateSignal('tabs.login');
  private readonly signUpLabel = translateSignal('tabs.signUp');

  protected readonly tabs = computed<SegmentedItem[]>(() => [
    { value: 'login', label: this.loginLabel(), link: '/login' },
    { value: 'sign-up', label: this.signUpLabel(), link: '/sign-up' },
  ]);
}

function deepestData(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot['data'] {
  let deepest = route;
  while (deepest.firstChild) deepest = deepest.firstChild;
  return deepest.data;
}
