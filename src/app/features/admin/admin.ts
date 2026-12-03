import { inject } from '@angular/core';
import { Role } from '@core/auth/role';
import { LanguageService } from '@core/i18n/language.service';
import { Tone } from '@shared/utils/tone';

/** Chip colour of each role (Stitch admin tables). */
export const ROLE_TONE: Readonly<Record<Role, Tone>> = {
  student: 'primary',
  teacher: 'success',
  parent: 'warning',
  admin: 'violet',
};

export interface AdminFormat {
  /** "$12", "$230.40", compact: "$63K". */
  money(value: number, compact?: boolean): string;
  /** "12,480". */
  number(value: number): string;
  /** "Oct 28, 2026". */
  date(iso: string): string;
  /** "+8.2%", "-0.3%". */
  change(value: number): string;
  /** "2.4%". */
  percent(value: number): string;
}

/**
 * Number and date formatting for the admin pages in the current language. Arabic keeps Latin
 * digits, like the rest of the app (prices, IDs and dates stay easy to compare). Amounts are
 * always written the English way ("$63,020", "$63K"): Arabic locales spell the currency "US$".
 */
export function injectFormat(): AdminFormat {
  const language = inject(LanguageService).language;
  const locale = () => (language() === 'ar' ? 'ar-u-nu-latn' : 'en');
  return {
    money: (value, compact = false) =>
      new Intl.NumberFormat('en', {
        style: 'currency',
        currency: 'USD',
        ...(compact
          ? { notation: 'compact', maximumFractionDigits: 0 }
          : { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 }),
      }).format(value),
    number: (value) => new Intl.NumberFormat(locale()).format(value),
    date: (iso) =>
      new Intl.DateTimeFormat(locale(), { month: 'short', day: 'numeric', year: 'numeric' }).format(
        new Date(iso),
      ),
    change: (value) =>
      new Intl.NumberFormat(locale(), {
        style: 'percent',
        signDisplay: 'exceptZero',
        maximumFractionDigits: 1,
      }).format(value / 100),
    percent: (value) =>
      new Intl.NumberFormat(locale(), { style: 'percent', maximumFractionDigits: 1 }).format(value / 100),
  };
}

