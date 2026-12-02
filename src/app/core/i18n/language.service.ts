import { DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export const LANGUAGES = ['en', 'ar'] as const;
export type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = 'latriva.lang';

/**
 * Current UI language: the one place that changes it. Keeps three things in step:
 * Transloco's active language, `<html lang dir>` (so the layout flips to RTL for Arabic,
 * as long as styles use logical properties), and the saved choice.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly transloco = inject(TranslocoService);

  private readonly _language = signal<Language>(readStoredLanguage());
  readonly language = this._language.asReadonly();

  constructor() {
    effect(() => {
      const lang = this._language();
      this.transloco.setActiveLang(lang);

      const html = this.document.documentElement;
      html.lang = lang;
      html.dir = lang === 'ar' ? 'rtl' : 'ltr';
      localStorage.setItem(STORAGE_KEY, lang);
    });
  }

  set(lang: Language): void {
    this._language.set(lang);
  }

  toggle(): void {
    this._language.update((lang) => (lang === 'ar' ? 'en' : 'ar'));
  }
}

function readStoredLanguage(): Language {
  const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEY);
  return stored === 'ar' ? 'ar' : 'en';
}
