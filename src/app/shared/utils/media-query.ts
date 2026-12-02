import { DestroyRef, inject, Signal, signal } from '@angular/core';

/** Mirrors src/styles/_breakpoints.scss. Keep both in sync. */
export const BREAKPOINTS = { xs: 520, sm: 640, md: 900, lg: 1100 } as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

/** `true` while the viewport is at or below the breakpoint (same as `bp.down()` in SCSS). */
export function injectIsDown(name: Breakpoint): Signal<boolean> {
  return injectMediaQuery(`(max-width: ${BREAKPOINTS[name]}px)`);
}

/** Signal that follows a CSS media query. Call in an injection context. */
export function injectMediaQuery(query: string): Signal<boolean> {
  if (typeof matchMedia === 'undefined') return signal(false).asReadonly();

  const mql = matchMedia(query);
  const matches = signal(mql.matches);
  const onChange = (e: MediaQueryListEvent) => matches.set(e.matches);

  mql.addEventListener('change', onChange);
  inject(DestroyRef).onDestroy(() => mql.removeEventListener('change', onChange));

  return matches.asReadonly();
}
