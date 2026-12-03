import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import {
  MONITOR_NOTIFICATION_KEYS,
  MonitorSettingsService,
} from '@core/data/monitor-settings.service';
import { Language, LanguageService } from '@core/i18n/language.service';
import { PasswordForm } from '@shared/components/account-forms/password-form';
import { ProfileForm } from '@shared/components/account-forms/profile-form';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Segmented, SegmentedItem } from '@shared/components/segmented/segmented';
import { SettingRow } from '@shared/components/settings-section/setting-row';
import { SettingsSection } from '@shared/components/settings-section/settings-section';
import { Switch } from '@shared/components/switch/switch';
import { injectMonitorRole } from '../monitoring';

/**
 * Teacher / parent settings. Stitch has no screen for them, so they follow Student Settings
 * (itself after "Admin Settings"): profile, language, notifications, account security.
 */
@Component({
  selector: 'app-monitor-settings',
  imports: [
    TranslocoDirective,
    Button,
    Icon,
    PasswordForm,
    ProfileForm,
    Segmented,
    SettingRow,
    SettingsSection,
    Switch,
  ],
  // Texts in public/i18n/monitoring/<lang>.json.
  providers: [provideTranslocoScope('monitoring')],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonitorSettings {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly languageService = inject(LanguageService);
  protected readonly store = inject(MonitorSettingsService);

  protected readonly role = injectMonitorRole();
  protected readonly notifications = this.store.notifications;
  protected readonly notificationKeys = MONITOR_NOTIFICATION_KEYS;

  protected readonly languages: SegmentedItem[] = [
    { value: 'en', label: 'English' },
    { value: 'ar', label: 'العربية' },
  ];

  protected readonly passwordOpen = signal(false);
  protected readonly passwordChanged = signal(false);

  protected setLanguage(value: string): void {
    if (value === 'en' || value === 'ar') this.languageService.set(value as Language);
  }

  protected openPassword(): void {
    this.passwordChanged.set(false);
    this.passwordOpen.set(true);
  }

  protected closePassword(changed: boolean): void {
    this.passwordOpen.set(false);
    this.passwordChanged.set(changed);
  }

  protected signOut(): void {
    this.auth.signOut();
    void this.router.navigateByUrl('/login');
  }
}
