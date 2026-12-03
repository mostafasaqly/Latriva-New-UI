import { computed, Injectable, signal } from '@angular/core';
import { isRole, Role } from './role';

export interface AppUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: Role;
  /** The AI service identifies users by phone; until sign up asks for it, the id is used. */
  readonly phone?: string;
}

const STORAGE_KEY = 'latriva.session';

/**
 * Holds the signed-in user. Single source of truth for "who is this and what may they see".
 *
 * There is no backend yet: `signIn` just stores the user. When the API exists, call it
 * from `signIn` and keep the rest of the app unchanged (it only reads `user`/`role`).
 * Never trust the role on the client for security: the API must enforce it too.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<AppUser | null>(readStoredUser());

  readonly user = this._user.asReadonly();
  readonly role = computed(() => this._user()?.role ?? null);
  readonly isAuthenticated = computed(() => this._user() !== null);

  signIn(user: AppUser): void {
    this._user.set(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }

  /** Profile edits from Settings (name, email). TEMPORARY: local only until the API exists. */
  updateProfile(patch: Pick<AppUser, 'name' | 'email'>): void {
    const user = this._user();
    if (user) this.signIn({ ...user, ...patch });
  }

  signOut(): void {
    this._user.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  hasRole(...roles: Role[]): boolean {
    const role = this.role();
    return role !== null && roles.includes(role);
  }
}

function readStoredUser(): AppUser | null {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isAppUser(parsed) ? parsed : null;
  } catch {
    return null; // corrupted storage: treat as signed out
  }
}

function isAppUser(value: unknown): value is AppUser {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v['id'] === 'string' &&
    typeof v['name'] === 'string' &&
    typeof v['email'] === 'string' &&
    isRole(v['role'])
  );
}
