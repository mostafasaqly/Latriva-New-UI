import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { WeakChapter } from '@core/data/weak-chapters.models';
import { LanguageService } from '@core/i18n/language.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { Tone } from '@shared/utils/tone';

/** Colour of each book's tag (Stitch). */
const BOOK_TONE: Record<string, Tone> = {
  'biology-10': 'success',
  'math-10': 'info',
  'chemistry-10': 'warning',
  'physics-10': 'primary',
};

const PRIORITY_ICON: Record<WeakChapter['priority'], IconName> = {
  high: 'alert',
  medium: 'clock',
  low: 'info-mark',
};

const DAY = 86_400_000;

/** One weak chapter: book, priority, accuracy, mastery, misses, topics and actions. */
@Component({
  selector: 'app-weak-chapter-card',
  imports: [RouterLink, TranslocoDirective, Button, Icon, ProgressBar],
  templateUrl: './weak-chapter-card.html',
  styleUrl: './weak-chapter-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card' },
})
export class WeakChapterCard {
  private readonly language = inject(LanguageService).language;

  readonly item = input.required<WeakChapter>();
  readonly askLink = input.required<string>();
  readonly practice = output();

  protected readonly bookTone = computed(() => BOOK_TONE[this.item().book.id] ?? 'neutral');
  protected readonly priorityIcon = computed(() => PRIORITY_ICON[this.item().priority]);

  /** "5 days ago", "yesterday" — in the UI language, with Latin digits. */
  protected readonly practicedAgo = computed(() => {
    const days = Math.round(
      (startOfDay(new Date(this.item().lastPracticed)) - startOfDay(new Date())) / DAY,
    );
    const locale = this.language() === 'ar' ? 'ar-u-nu-latn' : 'en';
    return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(days, 'day');
  });
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}
