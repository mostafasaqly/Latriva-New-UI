import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { Role } from '@core/auth/role';

/** What a notification is about; picks its icon and its text (`notifications.items.<kind>`). */
export type NotificationKind =
  'review' | 'weakChapter' | 'report' | 'usage' | 'linkRequest' | 'studentAlert' | 'payment';

export interface AppNotification {
  readonly id: string;
  readonly kind: NotificationKind;
  /** ISO date-time. */
  readonly at: string;
  /** Page it opens, relative to the role's area (e.g. "daily-review"). */
  readonly path: string;
  /** Values for the text. */
  readonly params?: Readonly<Record<string, string | number>>;
  readonly read?: boolean;
}

type Seed = Omit<AppNotification, 'at'> & { readonly hoursAgo: number };

/** Demo notifications per role, pointing at pages of that role. */
const SEEDS: Readonly<Record<Role, readonly Seed[]>> = {
  student: [
    { id: 's1', kind: 'review', path: 'daily-review', params: { count: 12 }, hoursAgo: 1 },
    {
      id: 's2',
      kind: 'weakChapter',
      path: 'weak-chapters',
      params: { chapter: 'Cell Division', accuracy: 48 },
      hoursAgo: 5,
    },
    { id: 's3', kind: 'report', path: 'analytics', hoursAgo: 26 },
    {
      id: 's4',
      kind: 'usage',
      path: 'subscription',
      params: { used: 24, limit: 30 },
      hoursAgo: 50,
      read: true,
    },
  ],
  teacher: [
    {
      id: 't1',
      kind: 'linkRequest',
      path: 'link-requests',
      params: { name: 'Omar Said' },
      hoursAgo: 2,
    },
    {
      id: 't2',
      kind: 'studentAlert',
      path: 'students/ahmed-fawzy',
      params: { name: 'Ahmed Fawzy', chapter: 'Algebra Basics' },
      hoursAgo: 20,
    },
  ],
  parent: [
    { id: 'p1', kind: 'report', path: 'children/yusuf-hassan#report', hoursAgo: 3 },
    {
      id: 'p2',
      kind: 'linkRequest',
      path: 'link-requests',
      params: { name: 'Yusuf Hassan' },
      hoursAgo: 30,
    },
  ],
  admin: [
    {
      id: 'a1',
      kind: 'linkRequest',
      path: 'link-requests',
      params: { name: 'Mona Adel' },
      hoursAgo: 1,
    },
    { id: 'a2', kind: 'payment', path: 'payments', params: { amount: '$12' }, hoursAgo: 4 },
    { id: 'a3', kind: 'report', path: 'overview', hoursAgo: 28, read: true },
  ],
};

/**
 * Notifications of the signed-in user, newest first. TEMPORARY: demo data per role until the
 * API exists; read state lasts for the visit.
 */
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly role = inject(AuthService).role;
  private readonly readIds = signal<ReadonlySet<string>>(new Set());
  private readonly loadedAt = Date.now();

  readonly items = computed<AppNotification[]>(() => {
    const role = this.role();
    if (!role) return [];
    const read = this.readIds();
    return SEEDS[role].map(({ hoursAgo, ...item }) => ({
      ...item,
      at: new Date(this.loadedAt - hoursAgo * 3_600_000).toISOString(),
      read: item.read || read.has(item.id),
    }));
  });

  readonly unread = computed(() => this.items().filter((n) => !n.read).length);

  markRead(id: string): void {
    this.readIds.update((ids) => new Set(ids).add(id));
  }

  markAllRead(): void {
    this.readIds.set(new Set(this.items().map((n) => n.id)));
  }
}
