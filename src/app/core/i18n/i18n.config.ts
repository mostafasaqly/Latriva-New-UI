import { HttpClient } from '@angular/common/http';
import {
  EnvironmentProviders,
  inject,
  Injectable,
  isDevMode,
  provideAppInitializer,
  Provider,
} from '@angular/core';
import { TitleStrategy } from '@angular/router';
import {
  provideTransloco,
  Translation,
  TranslocoLoader,
  TranslocoService,
} from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { LANGUAGES, LanguageService } from './language.service';
import { TranslatedTitleStrategy } from './translated-title.strategy';

/**
 * Loads `public/i18n/<lang>.json` (shared texts) and `public/i18n/<scope>/<lang>.json`
 * (one feature's texts, fetched only when that feature is opened).
 */
@Injectable({ providedIn: 'root' })
export class HttpTranslocoLoader implements TranslocoLoader {
  private readonly http = inject(HttpClient);

  getTranslation(path: string) {
    return this.http.get<Translation>(`i18n/${path}.json`);
  }
}

/** Everything the app needs for translations. Requires `provideHttpClient()`. */
export function provideI18n(): (Provider | EnvironmentProviders)[] {
  return [
    provideTransloco({
      config: {
        availableLangs: [...LANGUAGES],
        defaultLang: 'en',
        fallbackLang: 'en',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
        missingHandler: { useFallbackTranslation: true, logMissingKey: isDevMode() },
      },
      loader: HttpTranslocoLoader,
    }),
    { provide: TitleStrategy, useClass: TranslatedTitleStrategy },
    // Load the saved language before the first render, so no raw keys flash on screen.
    provideAppInitializer(() => {
      const lang = inject(LanguageService).language();
      return firstValueFrom(inject(TranslocoService).load(lang));
    }),
  ];
}
