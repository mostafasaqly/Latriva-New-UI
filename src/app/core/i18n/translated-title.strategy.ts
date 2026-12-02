import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, map, Subscription } from 'rxjs';

const APP_NAME = 'Latriva';

/**
 * Browser-tab title from translation keys in route data, updated when the language changes:
 *   data: { titleKey: 'titles.login' }                → "Log in · Latriva"
 *   data: { titleKey: 'nav.users', role: 'admin' }    → "Users · Admin · Latriva"
 *   data: { titleKey: 'titles.landing', titleIsFull } → the key's text alone
 */
@Injectable()
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly transloco = inject(TranslocoService);
  private readonly destroyRef = inject(DestroyRef);
  private current?: Subscription;

  override updateTitle(state: RouterStateSnapshot): void {
    const data = deepestData(state.root);
    const titleKey = data['titleKey'] as string | undefined;
    if (!titleKey) return;

    const parts = [this.transloco.selectTranslate<string>(titleKey)];
    if (data['role']) parts.push(this.transloco.selectTranslate<string>(`roles.${data['role']}`));

    this.current?.unsubscribe();
    // selectTranslate re-emits whenever the active language changes.
    this.current = combineLatest(parts)
      .pipe(
        map((texts) => (data['titleIsFull'] ? texts[0] : [...texts, APP_NAME].join(' · '))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((text) => this.title.setTitle(text));
  }
}

/** Merged route data, deeper routes winning (so a page overrides its layout). */
function deepestData(route: ActivatedRouteSnapshot): Record<string, unknown> {
  let data: Record<string, unknown> = { ...route.data };
  let child = route.firstChild;
  while (child) {
    data = { ...data, ...child.data };
    child = child.firstChild;
  }
  return data;
}
