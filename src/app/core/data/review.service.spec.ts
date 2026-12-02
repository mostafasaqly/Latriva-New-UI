import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LanguageService } from '@core/i18n/language.service';
import { LIBRARY_MOCK } from './mock/library.mock';
import { buildSheet, REVIEW_LIMITS, ReviewService } from './review.service';

describe('ReviewService', () => {
  let service: ReviewService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [{ provide: LanguageService, useValue: { language: signal('en') } }],
    });
    service = TestBed.inject(ReviewService);
  });

  afterEach(() => vi.useRealTimers());

  it('starts with the Stitch sheet (Biology, chapters 4 and 5)', () => {
    const sheet = service.sheet();
    expect(sheet.bookId).toBe('biology-10');
    expect(sheet.chapterIds).toEqual(['biology-10-4', 'biology-10-5']);
    expect(sheet.concepts.length).toBe(4);
    expect(sheet.definitions.map((d) => d.term)).toEqual([
      'Chlorophyll',
      'ATP',
      'Stomata',
      'Mitochondria',
    ]);
    expect(sheet.flow.length).toBe(7);
    expect(sheet.facts.at(-1)?.chapter).toBe(5);
  });

  it('changing the book clears the chapters', () => {
    service.setBook('physics-10');
    expect(service.draft().chapterIds).toEqual([]);
    expect(service.chapters()).toEqual([]);
  });

  it('only changes the sheet when generated', async () => {
    service.setLanguage('ar');
    service.toggleChapter('biology-10-5');
    expect(service.sheet().language).not.toBe('ar');

    const done = service.generate();
    expect(service.generating()).toBe(true);
    vi.runAllTimers();
    await done;

    expect(service.generating()).toBe(false);
    expect(service.sheet().language).toBe('ar');
    expect(service.sheet().chapterIds).toEqual(['biology-10-4']);
  });

  it('no chapters covers the whole book, within the limits', () => {
    const sheet = buildSheet({ bookId: 'math-10', chapterIds: [], language: 'en' }, LIBRARY_MOCK);
    expect(sheet.chapterIds).toEqual([]);
    expect(sheet.concepts.length).toBe(REVIEW_LIMITS.concepts);
    expect(sheet.facts.length).toBe(REVIEW_LIMITS.facts);
    expect(sheet.flow.length).toBe(6);
  });
});
