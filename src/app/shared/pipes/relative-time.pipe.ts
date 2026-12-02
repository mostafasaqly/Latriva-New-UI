import { inject, Pipe, PipeTransform } from '@angular/core';
import { LanguageService } from '@core/i18n/language.service';

const UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/**
 * "2 hours ago", "yesterday", "منذ يومين" in the current UI language.
 * Impure because the output depends on the language signal; cheap (no allocation when unchanged).
 */
@Pipe({ name: 'relativeTime', pure: false })
export class RelativeTimePipe implements PipeTransform {
  private readonly language = inject(LanguageService).language;
  private cache?: { key: string; value: string };

  transform(date: Date | string | number | null | undefined, now: number = Date.now()): string {
    if (date == null) return '';
    const time = new Date(date).getTime();
    const lang = this.language();
    // Rounded to the minute so the cache survives change detection runs.
    const key = `${lang}|${time}|${Math.floor(now / 60000)}`;
    if (this.cache?.key === key) return this.cache.value;

    const seconds = (time - now) / 1000;
    const format = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
    const [unit, size] = UNITS.find(([, size]) => Math.abs(seconds) >= size) ?? ['minute', 60];
    const value = format.format(Math.round(seconds / size), unit);
    this.cache = { key, value };
    return value;
  }
}
