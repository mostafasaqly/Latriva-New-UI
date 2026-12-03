import { computed, Injectable } from '@angular/core';
import { Role, ROLES } from '@core/auth/role';
import { AdminUser, UserDraft, UserStatus } from './admin.models';
import { usersSeed } from './admin.mock';
import { daysAgo, stored } from './stored';

/** Every account on the platform (admin "Users"). TEMPORARY: mock data in localStorage. */
@Injectable({ providedIn: 'root' })
export class AdminUsersService {
  private readonly store = stored('users', () => usersSeed(new Date()));

  readonly users = this.store.value;

  /** Accounts per role, for the role tabs. */
  readonly counts = computed(() => {
    const counts = Object.fromEntries(ROLES.map((r) => [r, 0])) as Record<Role, number>;
    for (const user of this.users()) counts[user.role]++;
    return counts;
  });

  /** Newest accounts first. */
  readonly recent = computed(() =>
    [...this.users()].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)),
  );

  /** Accounts waiting for an admin to approve them. */
  readonly pending = computed(() => this.users().filter((u) => u.status === 'pending').length);

  user(id: string): AdminUser | undefined {
    return this.users().find((u) => u.id === id);
  }

  emailTaken(email: string, exceptId?: string): boolean {
    const wanted = email.trim().toLowerCase();
    return this.users().some((u) => u.id !== exceptId && u.email.toLowerCase() === wanted);
  }

  /** Creates the account and returns its id. */
  add(draft: UserDraft, now = new Date()): string {
    const number = Math.max(1000, ...this.users().map((u) => u.number)) + 1;
    const user: AdminUser = {
      ...clean(draft),
      id: `u-${number}`,
      number,
      joinedAt: now.toISOString(),
      lastActiveAt: now.toISOString(),
      ...(draft.plan !== 'free' ? { renewsAt: daysAgo(-30, now) } : {}),
      country: 'Egypt',
      ...(draft.role === 'student' ? { quizzes: 0, accuracy: 0 } : {}),
      ...(draft.role === 'teacher' || draft.role === 'parent' ? { linked: 0 } : {}),
    };
    this.store.set([user, ...this.users()]);
    return user.id;
  }

  update(id: string, draft: UserDraft, now = new Date()): void {
    this.store.update((users) =>
      users.map((u) => {
        if (u.id !== id) return u;
        const next: AdminUser = { ...u, ...clean(draft) };
        if (draft.plan === 'free') {
          const { renewsAt: _, ...rest } = next;
          return rest;
        }
        return next.renewsAt ? next : { ...next, renewsAt: daysAgo(-30, now) };
      }),
    );
  }

  setStatus(id: string, status: UserStatus): void {
    this.store.update((users) => users.map((u) => (u.id === id ? { ...u, status } : u)));
  }
}

function clean(draft: UserDraft): UserDraft {
  return {
    ...draft,
    name: draft.name.trim(),
    email: draft.email.trim(),
    phone: draft.phone.trim(),
  };
}
