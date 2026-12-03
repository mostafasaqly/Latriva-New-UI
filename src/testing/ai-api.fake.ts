import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AiApi } from '@core/api/ai-api';
import { AiUser } from '@core/api/ai-user';

export const TEST_PHONE = '01000000000';

/**
 * A stand-in for the AI service: every endpoint is a `vi.fn()` with a sensible default.
 * Override one with `api.method.mockResolvedValue(...)` in a test.
 */
type Fn = ReturnType<typeof vi.fn>;

export function provideFakeAi(overrides: Partial<Record<keyof AiApi, Fn>> = {}) {
  const api: Record<string, Fn> = {
    books: vi.fn().mockResolvedValue(['all_books', 'General_Surgery_2021', 'Basic_Surgery']),
    chapters: vi.fn().mockResolvedValue({ book_name: '', total_chapters: 0, chapters: [] }),
    sessions: vi.fn().mockResolvedValue([]),
    createSession: vi.fn(),
    messages: vi.fn().mockResolvedValue([]),
    askStream: vi.fn(),
    generateQuiz: vi.fn(),
    generateWeakPointQuiz: vi.fn(),
    evaluate: vi.fn(),
    quizResults: vi.fn().mockRejectedValue(new Error('no results')),
    chunkCount: vi.fn().mockResolvedValue({ book_name: '', available_chunks: 100 }),
    weakPoints: vi.fn().mockResolvedValue({ phone: TEST_PHONE, total: 0, weak_points: [] }),
    weakChapters: vi.fn().mockResolvedValue({ phone: TEST_PHONE, total: 0, weak_chapters: [] }),
    reviews: vi.fn().mockResolvedValue({ book_name: '', language: 'en', total: 0, reviews: [] }),
    bookReview: vi.fn(),
    chapterReview: vi.fn(),
    ...overrides,
  };
  TestBed.configureTestingModule({
    providers: [
      { provide: AiApi, useValue: api },
      {
        provide: AiUser,
        useValue: { phone: signal(TEST_PHONE), ensure: () => Promise.resolve(TEST_PHONE) },
      },
    ],
  });
  return api as Record<keyof AiApi, Fn>;
}

/** Lets pending promises (and the effects they trigger) settle. */
export async function settle(): Promise<void> {
  for (let i = 0; i < 5; i++) {
    await Promise.resolve();
    TestBed.tick();
  }
}
