import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ReviewService } from '@core/data/review.service';
import { Language, LANGUAGES } from '@core/i18n/language.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Segmented, SegmentedItem } from '@shared/components/segmented/segmented';
import { injectPlural } from '@shared/utils/plural';
import { Select, SelectOption } from '@shared/components/select/select';

/** Settings card: book, review language, chapters, and the button that makes the sheet. */
@Component({
  selector: 'app-review-config',
  imports: [Select, SelectOption, TranslocoDirective, Button, Icon, Segmented],
  templateUrl: './review-config.html',
  styleUrl: './review-config.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card' },
})
export class ReviewConfig {
  protected readonly review = inject(ReviewService);
  protected readonly plural = injectPlural();

  readonly regenerate = output();

  protected readonly selected = computed(() => new Set(this.review.draft().chapterIds));

  protected languageItems(t: (key: string) => string): SegmentedItem[] {
    return LANGUAGES.map((lang) => ({ value: lang, label: t('languages.' + lang) }));
  }

  protected setLanguage(value: string): void {
    this.review.setLanguage(value as Language);
  }
}
