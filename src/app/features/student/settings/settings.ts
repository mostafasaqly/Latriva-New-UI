import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import {
  DAILY_GOALS,
  NOTIFICATION_KEYS,
  REMINDER_TIMES,
  StudentSettingsService,
} from '@core/data/student-settings.service';
import { Language, LanguageService } from '@core/i18n/language.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Segmented, SegmentedItem } from '@shared/components/segmented/segmented';
import { SettingRow } from '@shared/components/settings-section/setting-row';
import { SettingsSection } from '@shared/components/settings-section/settings-section';
import { Switch } from '@shared/components/switch/switch';
import { PasswordForm } from '@shared/components/account-forms/password-form';
import { ProfileForm } from '@shared/components/account-forms/profile-form';
import { Select, SelectOption } from '@shared/components/select/select';

/**
 * Student settings. Stitch has no screen for it, so it follows "Admin Settings": one card per
 * topic, toggle rows, and the account actions last.
 */
@Component({
  selector: 'app-student-settings',
  imports: [
    Select,
    SelectOption,
    TranslocoDirective,
    Button,
    Icon,
    Segmented,
    SettingRow,
    SettingsSection,
    Switch,
    PasswordForm,
    ProfileForm,
  ],
  providers: [provideTranslocoScope('student')],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly languageService = inject(LanguageService);
  protected readonly store = inject(StudentSettingsService);

  protected readonly settings = this.store.settings;
  protected readonly goals = DAILY_GOALS;
  protected readonly times = REMINDER_TIMES;
  protected readonly notificationKeys = NOTIFICATION_KEYS;

  protected readonly languages: SegmentedItem[] = [
    { value: 'en', label: 'English' },
    { value: 'ar', label: 'العربية' },
  ];

  protected readonly passwordOpen = signal(false);
  protected readonly passwordChanged = signal(false);

  protected setLanguage(value: string): void {
    if (value === 'en' || value === 'ar') this.languageService.set(value as Language);
  }

  /** "20:00" in the UI language (8:00 PM / 8:00 م). */
  protected timeLabel(time: string): string {
    const [h, m] = time.split(':').map(Number);
    const locale = this.languageService.language() === 'ar' ? 'ar-u-nu-latn' : 'en';
    return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(
      new Date(2000, 0, 1, h, m),
    );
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
