import { computed, Injectable, signal } from '@angular/core';

export const DAILY_GOALS = [15, 30, 45, 60, 90] as const;
export const REMINDER_TIMES = ['16:00', '18:00', '20:00', '21:00'] as const;
export const GRADES = [9, 10, 11, 12] as const;

export type NotificationKey = 'dailyReminder' | 'weeklyReport' | 'streak' | 'updates';
export const NOTIFICATION_KEYS: readonly NotificationKey[] = [
  'dailyReminder',
  'weeklyReport',
  'streak',
  'updates',
];

export interface StudentSettings {
  readonly grade: number;
  /** Minutes a day; drives the dashboard and analytics goal lines. */
  readonly dailyGoal: number;
  /** "HH:mm", local time of the daily review reminder. */
  readonly reminderTime: string;
  readonly notifications: Readonly<Record<NotificationKey, boolean>>;
  /** Linked parents and teachers can see progress and reports. */
  readonly shareProgress: boolean;
}

const STORAGE_KEY = 'latriva.settings.student';

const DEFAULTS: StudentSettings = {
  grade: 10,
  dailyGoal: 60,
  reminderTime: '20:00',
  notifications: { dailyReminder: true, weeklyReport: true, streak: true, updates: false },
  shareProgress: true,
};

/**
 * The student's preferences. TEMPORARY: kept in localStorage until the API exists; pages read
 * `settings` and call `update`.
 */
@Injectable({ providedIn: 'root' })
export class StudentSettingsService {
  private readonly _settings = signal<StudentSettings>(readStored());

  readonly settings = this._settings.asReadonly();
  readonly dailyGoal = computed(() => this._settings().dailyGoal);

  update(patch: Partial<StudentSettings>): void {
    this._settings.update((s) => ({ ...s, ...patch }));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._settings()));
    } catch {
      // Storage unavailable: the change lasts for this visit.
    }
  }

  setNotification(key: NotificationKey, on: boolean): void {
    this.update({ notifications: { ...this._settings().notifications, [key]: on } });
  }
}

function readStored(): StudentSettings {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<StudentSettings>) : {};
    return {
      ...DEFAULTS,
      ...parsed,
      notifications: { ...DEFAULTS.notifications, ...parsed.notifications },
    };
  } catch {
    return DEFAULTS;
  }
}
