import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AiReview } from '@core/api/ai-api.models';
import { LanguageService } from '@core/i18n/language.service';
import { provideFakeAi, settle } from '../../../testing/ai-api.fake';
import { buildSheet, ReviewService } from './review.service';

const review = (chapter: number): AiReview => ({
  book_name: 'General_Surgery_2021',
  chapter_number: chapter,
  chapter_title: chapter ? `Chapter ${chapter}` : 'Whole Book',
  language: 'en',
  content: {
    key_concepts: [{ title: 'Shock', summary: 'Low perfusion.' }],
    high_yield_facts: ['Fact one'],
    definitions: { Wound: 'An injury.' },
    quick_recap: `Recap ${chapter}`,
  },
});

describe('ReviewService', () => {
  let api: ReturnType<typeof provideFakeAi>;

  beforeEach(() => {
    api = provideFakeAi({
      bookReview: vi.fn().mockResolvedValue(review(0)),
      chapterReview: vi.fn((_b: string, n: number) => Promise.resolve(review(n))),
    });
    TestBed.configureTestingModule({
      providers: [{ provide: LanguageService, useValue: { language: signal('en') } }],
    });
  });

  it('starts on the first book and makes its whole-book sheet', async () => {
    const service = TestBed.inject(ReviewService);
    await settle();
    await settle();
    expect(service.draft().bookId).toBe('General_Surgery_2021');
    expect(api.bookReview).toHaveBeenCalledWith('General_Surgery_2021', 'en');
    expect(service.sheet().concepts).toEqual([{ title: 'Shock', text: 'Low perfusion.' }]);
    expect(service.generating()).toBe(false);
  });

  it('uses a stored review instead of writing it again', async () => {
    api.reviews.mockResolvedValue({
      book_name: 'General_Surgery_2021',
      language: 'en',
      total: 1,
      reviews: [review(0)],
    });
    const service = TestBed.inject(ReviewService);
    await settle();
    await settle();
    expect(api.reviews).toHaveBeenCalledWith('General_Surgery_2021', 'en');
    expect(api.bookReview).not.toHaveBeenCalled();
    expect(service.sheet().recap).toBe('Recap 0');
  });

  it('remakes the sheet in the new language as soon as it is picked', async () => {
    const service = TestBed.inject(ReviewService);
    await settle();
    await settle();
    service.setLanguage('ar');
    await settle();
    await settle();
    expect(api.reviews).toHaveBeenLastCalledWith('General_Surgery_2021', 'ar');
    expect(api.bookReview).toHaveBeenLastCalledWith('General_Surgery_2021', 'ar');
    expect(service.sheet().language).toBe('ar');
  });

  it('flags a sheet that could not be made', async () => {
    api.bookReview.mockRejectedValue(new Error('down'));
    const service = TestBed.inject(ReviewService);
    await settle();
    await settle();
    expect(service.error()).toBe(true);
  });

  it('merges chapter reviews into one sheet', () => {
    const sheet = buildSheet(
      { bookId: 'General_Surgery_2021', chapterIds: ['x::1', 'x::2'], language: 'en' },
      [review(1), review(2)],
    );
    expect(sheet.facts).toEqual([
      { text: 'Fact one', chapter: 1 },
      { text: 'Fact one', chapter: 2 },
    ]);
    expect(sheet.definitions).toEqual([
      { term: 'Wound', text: 'An injury.' },
      { term: 'Wound', text: 'An injury.' },
    ]);
    expect(sheet.recap).toBe('Recap 1\n\nRecap 2');
    expect(sheet.flow).toEqual([]);
  });
});
