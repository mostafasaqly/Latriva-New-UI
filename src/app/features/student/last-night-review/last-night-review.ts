import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  inject,
  signal,
} from '@angular/core';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { ReviewService } from '@core/data/review.service';
import { ReviewSheet } from '@core/data/review.models';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ReviewConfig } from './review-config';
import { ReviewFlow } from './review-flow';
import { ReviewSection } from './review-section';
import { ReviewToc, TocItem } from './review-toc';

type SectionKey = 'concepts' | 'facts' | 'definitions' | 'recap' | 'flow';

const SECTION_IDS: Record<SectionKey, string> = {
  concepts: 'key-concepts',
  facts: 'important-facts',
  definitions: 'definitions',
  recap: 'quick-recap',
  flow: 'flowchart',
};

/** Stitch: "Last Night Review": a revision sheet made from a book's chapters. */
@Component({
  selector: 'app-student-last-night-review',
  imports: [TranslocoDirective, Button, Icon, ReviewConfig, ReviewFlow, ReviewSection, ReviewToc],
  providers: [provideTranslocoScope('student')],
  templateUrl: './last-night-review.html',
  styleUrl: './last-night-review.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LastNightReview {
  private readonly document = inject(DOCUMENT);
  private readonly transloco = inject(TranslocoService);
  protected readonly review = inject(ReviewService);

  protected readonly ids = SECTION_IDS;
  protected readonly sheet = this.review.sheet;
  protected readonly book = computed(() => this.review.bookOf(this.sheet().bookId));

  /** Chapter numbers the sheet covers, in book order (empty = whole book). */
  protected readonly chapterNumbers = computed(() => {
    const ids = new Set(this.sheet().chapterIds);
    return (this.book()?.chapters ?? []).filter((ch) => ids.has(ch.id)).map((ch) => ch.number);
  });

  /** Sections that have content, in order. */
  protected readonly sections = computed(() => {
    const sheet = this.sheet();
    const has: Record<SectionKey, boolean> = {
      concepts: sheet.concepts.length > 0,
      facts: sheet.facts.length > 0,
      definitions: sheet.definitions.length > 0,
      recap: !!sheet.recap,
      flow: sheet.flow.length > 0,
    };
    return (Object.keys(SECTION_IDS) as SectionKey[]).filter((key) => has[key]);
  });

  protected readonly copyState = signal<'idle' | 'copied' | 'failed'>('idle');
  private copyTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.copyTimer));
  }

  protected tocItems(t: (key: string) => string): TocItem[] {
    return this.sections().map((key) => ({ id: SECTION_IDS[key], label: t('sections.' + key) }));
  }

  protected regenerate(): void {
    void this.review.generate();
  }

  protected async copy(): Promise<void> {
    clearTimeout(this.copyTimer);
    try {
      await navigator.clipboard.writeText(this.plainText(this.sheet()));
      this.copyState.set('copied');
    } catch {
      this.copyState.set('failed');
    }
    this.copyTimer = setTimeout(() => this.copyState.set('idle'), 2500);
  }

  /** The browser's print dialog offers "Save as PDF"; print styles keep only the sheet. */
  protected print(): void {
    this.document.defaultView?.print();
  }

  /** The sheet as plain text, for pasting into notes. */
  private plainText(sheet: ReviewSheet): string {
    const t = (key: string, params?: object) =>
      this.transloco.translate(`student.lastNightReview.${key}`, params);
    const chapters = this.chapterNumbers();
    const lines = [
      `${t('title')} — ${this.book()?.title ?? ''}`,
      chapters.length
        ? chapters.map((n) => t('chapterShort', { n })).join(t('comma') + ' ')
        : t('allChapters'),
    ];
    const block = (key: SectionKey, rows: string[]) => {
      if (rows.length) lines.push('', t('sections.' + key).toUpperCase(), ...rows);
    };
    block(
      'concepts',
      sheet.concepts.map((c, i) => `${i + 1}. ${c.title}: ${c.text}`),
    );
    block(
      'facts',
      sheet.facts.map((f) =>
        f.chapter ? `• ${f.text} (${t('chapterShort', { n: f.chapter })})` : `• ${f.text}`,
      ),
    );
    block(
      'definitions',
      sheet.definitions.map((d) => `• ${d.term}: ${d.text}`),
    );
    block('recap', sheet.recap ? [sheet.recap] : []);
    block('flow', sheet.flow.length ? [sheet.flow.map((n) => n.label).join(' → ')] : []);
    return lines.join('\n');
  }
}
