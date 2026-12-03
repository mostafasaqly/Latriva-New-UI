import { IconName } from '@shared/components/icon/icons';
import { Role } from '@core/auth/role';
import { NavBadge } from './nav-badges';

export interface NavItem {
  /** Translation key, e.g. 'nav.dashboard' (public/i18n/<lang>.json). */
  readonly labelKey: string;
  /** Path relative to the role's home, e.g. 'dashboard' → /student/dashboard. */
  readonly path: string;
  readonly icon: IconName;
  /** Optional counter next to the label (e.g. cards due today). */
  readonly badge?: NavBadge;
}

/**
 * Sidebar of each role, taken from the Stitch screens. The role's routes are generated from
 * this list (see `role-routes.ts`), so a link here can never point to a missing page.
 * The first item is the role's landing page after sign-in.
 */
export const NAV_BY_ROLE: Readonly<Record<Role, readonly NavItem[]>> = {
  student: [
    { labelKey: 'nav.dashboard', path: 'dashboard', icon: 'dashboard' },
    { labelKey: 'nav.chat', path: 'chat', icon: 'chat' },
    { labelKey: 'nav.quiz', path: 'quiz', icon: 'play' },
    { labelKey: 'nav.lastNightReview', path: 'last-night-review', icon: 'moon' },
    { labelKey: 'nav.dailyReview', path: 'daily-review', icon: 'calendar', badge: 'dueCards' },
    { labelKey: 'nav.weakChapters', path: 'weak-chapters', icon: 'alert' },
    { labelKey: 'nav.analytics', path: 'analytics', icon: 'chart' },
    { labelKey: 'nav.subscription', path: 'subscription', icon: 'card' },
    { labelKey: 'nav.settings', path: 'settings', icon: 'settings' },
  ],
  teacher: [
    { labelKey: 'nav.overview', path: 'overview', icon: 'dashboard' },
    { labelKey: 'nav.students', path: 'students', icon: 'users' },
    { labelKey: 'nav.linkRequests', path: 'link-requests', icon: 'link' },
    { labelKey: 'nav.settings', path: 'settings', icon: 'settings' },
  ],
  parent: [
    { labelKey: 'nav.overview', path: 'overview', icon: 'dashboard' },
    { labelKey: 'nav.children', path: 'children', icon: 'users' },
    { labelKey: 'nav.linkRequests', path: 'link-requests', icon: 'link' },
    { labelKey: 'nav.settings', path: 'settings', icon: 'settings' },
  ],
  admin: [
    { labelKey: 'nav.overview', path: 'overview', icon: 'dashboard' },
    { labelKey: 'nav.users', path: 'users', icon: 'users' },
    { labelKey: 'nav.linkRequests', path: 'link-requests', icon: 'link' },
    { labelKey: 'nav.books', path: 'books', icon: 'book' },
    { labelKey: 'nav.courses', path: 'courses', icon: 'graduation' },
    { labelKey: 'nav.subscriptions', path: 'subscriptions', icon: 'card' },
    { labelKey: 'nav.payments', path: 'payments', icon: 'wallet' },
    { labelKey: 'nav.settings', path: 'settings', icon: 'settings' },
  ],
};
