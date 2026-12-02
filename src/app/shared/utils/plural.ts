import { computed, inject } from '@angular/core';
import { LanguageService } from '@core/i18n/language.service';

/**
 * Plural category of a number in the UI language ("one", "few", "many"…), to pick a translation:
 * `t('chapters.' + plural(n), { count: n })`. English files need only `one` and `other`;
 * Arabic ones add `zero`, `two`, `few` and `many`. Call in an injection context.
 */
export function injectPlural(): (count: number) => Intl.LDMLPluralRule {
  const language = inject(LanguageService).language;
  const rules = computed(() => new Intl.PluralRules(language()));
  return (count) => rules().select(count);
}
