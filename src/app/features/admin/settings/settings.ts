import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { AuthService } from '@core/auth/auth.service';
import { ADMIN_TOGGLE_KEYS, PlatformSettings } from '@core/data/admin/admin.models';
import { AdminSettingsService } from '@core/data/admin/admin-settings.service';
import { Language, LanguageService } from '@core/i18n/language.service';
import { PasswordForm } from '@shared/components/account-forms/password-form';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Segmented, SegmentedItem } from '@shared/components/segmented/segmented';
import { SettingRow } from '@shared/components/settings-section/setting-row';
import { SettingsSection } from '@shared/components/settings-section/settings-section';
import { Switch } from '@shared/components/switch/switch';
import { Select, SelectOption } from '@shared/components/select/select';

type Preference = 'currency' | 'trialDays' | 'defaultLanguage' | 'sessionMinutes';

/** Choices of each platform preference, in the order of the select. */
const PREFERENCES: ReadonlyArray<{ key: Preference; options: readonly (string | number)[] }> = [
  { key: 'currency', options: ['usd', 'egp', 'eur'] },
  { key: 'trialDays', options: [0, 7, 14, 30] },
  { key: 'defaultLanguage', options: ['en', 'ar'] },
  { key: 'sessionMinutes', options: [30, 60, 240, 480] },
];

/**
 * Stitch "Admin Settings": platform identity, the admin's own language, access and notification
 * switches, platform preferences and admin security (password, sign out).
 */
@Component({
  selector: 'app-admin-settings',
  imports: [
    Select,
    SelectOption,
    ReactiveFormsModule,
    TranslocoDirective,
    Button,
    Icon,
    PasswordForm,
    Segmented,
    SettingRow,
    SettingsSection,
    Switch,
  ],
  providers: [provideTranslocoScope('admin')],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminSettings {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  protected readonly store = inject(AdminSettingsService);
  protected readonly languageService = inject(LanguageService);

  protected readonly settings = this.store.settings;
  protected readonly toggleKeys = ADMIN_TOGGLE_KEYS;
  protected readonly preferences = PREFERENCES;
  protected readonly languages: SegmentedItem[] = [
    { value: 'en', label: 'English' },
    { value: 'ar', label: 'العربية' },
  ];

  /* ---------- platform ---------- */
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(60)]],
    supportEmail: ['', [Validators.required, Validators.email]],
    url: ['', [Validators.required, Validators.pattern(/^https?:\/\/[^\s/$.?#].[^\s]*$/i)]],
  });
  protected readonly platformSaved = signal(false);

  constructor() {
    effect(() => {
      const s = this.settings();
      untracked(() => {
        if (!this.form.dirty)
          this.form.reset({ name: s.name, supportEmail: s.supportEmail, url: s.url });
      });
    });
    this.form.valueChanges.subscribe(() => this.platformSaved.set(false));
  }

  protected invalid(field: 'name' | 'supportEmail' | 'url'): boolean {
    const c = this.form.controls[field];
    return c.touched && c.invalid;
  }

  protected savePlatform(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.host.nativeElement
        .querySelector<HTMLElement>('.platform [aria-invalid="true"]')
        ?.focus();
      return;
    }
    const value = this.form.getRawValue();
    this.store.save({
      name: value.name.trim(),
      supportEmail: value.supportEmail.trim(),
      url: value.url.trim(),
    });
    this.form.markAsPristine();
    this.platformSaved.set(true);
  }

  /* ---------- language, preferences ---------- */
  protected setLanguage(value: string): void {
    if (value === 'en' || value === 'ar') this.languageService.set(value as Language);
  }

  protected readonly preferenceSaved = signal(false);

  protected setPreference(key: Preference, raw: string | number): void {
    const numeric = key === 'trialDays' || key === 'sessionMinutes';
    this.store.save({ [key]: numeric ? Number(raw) : raw } as Partial<PlatformSettings>);
    this.preferenceSaved.set(true);
  }

  /* ---------- security ---------- */
  protected readonly passwordOpen = signal(false);
  protected readonly passwordChanged = signal(false);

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
