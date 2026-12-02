import { TestBed } from '@angular/core/testing';
import { LanguageService } from '@core/i18n/language.service';
import { translocoTesting } from '../../../testing/i18n';
import { RelativeTimePipe } from './relative-time.pipe';

describe('RelativeTimePipe', () => {
  const now = new Date('2026-12-02T12:00:00Z').getTime();
  const hours = (h: number) => now - h * 3600 * 1000;

  function pipe() {
    TestBed.configureTestingModule({ imports: [translocoTesting()] });
    return TestBed.runInInjectionContext(() => new RelativeTimePipe());
  }

  it('formats past times in English', () => {
    localStorage.setItem('latriva.lang', 'en');
    const p = pipe();
    expect(p.transform(hours(2), now)).toBe('2 hours ago');
    expect(p.transform(hours(24), now)).toBe('yesterday');
    expect(p.transform(hours(48), now)).toBe('2 days ago');
  });

  it('follows the UI language', () => {
    localStorage.setItem('latriva.lang', 'en');
    const p = pipe();
    TestBed.inject(LanguageService).set('ar');
    expect(p.transform(hours(24), now)).toBe('أمس');
  });
});
