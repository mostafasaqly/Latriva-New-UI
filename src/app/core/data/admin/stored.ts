import { signal, Signal } from '@angular/core';

export interface Stored<T> {
  readonly value: Signal<T>;
  set(value: T): void;
  update(change: (value: T) => T): void;
}

/**
 * A signal kept in localStorage under `latriva.admin.<key>`. TEMPORARY: the admin mock data lives
 * in the browser until the API exists; `seed` gives the Stitch demo data on the first visit.
 */
export function stored<T>(key: string, seed: () => T): Stored<T> {
  const storageKey = 'latriva.admin.' + key;
  const state = signal<T>(read(storageKey) ?? seed());
  const set = (value: T) => {
    state.set(value);
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Storage unavailable: the change lasts for this visit.
    }
  };
  return { value: state.asReadonly(), set, update: (change) => set(change(state())) };
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** ISO date `days` before `now` (fractions allowed: 0.125 = 3 hours). */
export function daysAgo(days: number, now: Date): string {
  return new Date(now.getTime() - days * 24 * 3600 * 1000).toISOString();
}
