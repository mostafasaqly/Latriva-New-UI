import { Injectable } from '@angular/core';
import { AdminToggleKey, PlatformSettings } from './admin.models';
import { PLATFORM_SETTINGS_SEED } from './admin.mock';
import { stored } from './stored';

/** Platform configuration (admin "Settings"). TEMPORARY: kept in localStorage. */
@Injectable({ providedIn: 'root' })
export class AdminSettingsService {
  private readonly store = stored<PlatformSettings>('settings', () => PLATFORM_SETTINGS_SEED);

  readonly settings = this.store.value;

  save(change: Partial<Omit<PlatformSettings, 'toggles'>>): void {
    this.store.update((s) => ({ ...s, ...change }));
  }

  setToggle(key: AdminToggleKey, on: boolean): void {
    this.store.update((s) => ({ ...s, toggles: { ...s.toggles, [key]: on } }));
  }
}
