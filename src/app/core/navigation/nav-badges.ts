import { inject, Injectable, Injector, runInInjectionContext, Signal } from '@angular/core';
import { StudentService } from '@core/data/student.service';

/** Counters a sidebar link can show (`NavItem.badge`). */
export type NavBadge = 'dueCards';

@Injectable({ providedIn: 'root' })
export class NavBadges {
  private readonly sources: Record<NavBadge, () => Signal<number>> = {
    // Lazy: a teacher never instantiates the student data.
    dueCards: () => inject(StudentService).dueCards,
  };
  private readonly cache = new Map<NavBadge, Signal<number>>();
  private readonly injector = inject(Injector);

  count(badge: NavBadge): number {
    let source = this.cache.get(badge);
    if (!source) {
      source = runInInjectionContext(this.injector, this.sources[badge]);
      this.cache.set(badge, source);
    }
    return source();
  }
}
