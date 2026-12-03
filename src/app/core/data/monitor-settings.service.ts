import { inject, Injectable, linkedSignal } from '@angular/core';
import { AuthService } from '@core/auth/auth.service';
import { Role } from '@core/auth/role';

export type MonitorNotificationKey = 'requestUpdates' | 'studentAlerts' | 'weeklyReport' | 'updates';
export const MONITOR_NOTIFICATION_KEYS: readonly MonitorNotificationKey[] = [
  'requestUpdates',
  'studentAlerts',
  'weeklyReport',
  'updates',
];

export type MonitorNotifications = Readonly<Record<MonitorNotificationKey, boolean>>;

const DEFAULTS: MonitorNotifications = {
  requestUpdates: true,
  studentAlerts: true,
  weeklyReport: true,
  updates: false,
};

const STORAGE_PREFIX = 'latriva.settings.';

/**
 * Notification preferences of the signed-in teacher or parent. TEMPORARY: kept in localStorage
 * (one entry per role) until the API exists.
 */
@Injectable({ providedIn: 'root' })
export class MonitorSettingsService {
  private readonly role = inject(AuthService).role;
  private readonly _notifications = linkedSignal<MonitorNotifications>(() => load(this.role()));

  readonly notifications = this._notifications.asReadonly();

  set(key: MonitorNotificationKey, on: boolean): void {
    this._notifications.update((n) => ({ ...n, [key]: on }));
    const role = this.role();
    try {
      if (role) localStorage.setItem(STORAGE_PREFIX + role, JSON.stringify(this._notifications()));
    } catch {
      // Storage unavailable: the change lasts for this visit.
    }
  }
}

function load(role: Role | null): MonitorNotifications {
  try {
    const raw = role ? localStorage.getItem(STORAGE_PREFIX + role) : null;
    return { ...DEFAULTS, ...(raw ? (JSON.parse(raw) as Partial<MonitorNotifications>) : {}) };
  } catch {
    return DEFAULTS;
  }
}
