import { TranslocoTestingModule, TranslocoTestingOptions } from '@jsverse/transloco';
import ar from '../../public/i18n/ar.json';
import en from '../../public/i18n/en.json';

/**
 * Real shared translations for unit tests, loaded synchronously (no HTTP).
 * Usage: `imports: [translocoTesting()]` in TestBed.configureTestingModule.
 */
export function translocoTesting(options: TranslocoTestingOptions = {}) {
  return TranslocoTestingModule.forRoot({
    langs: { en, ar },
    translocoConfig: { availableLangs: ['en', 'ar'], defaultLang: 'en' },
    preloadLangs: true,
    ...options,
  });
}
