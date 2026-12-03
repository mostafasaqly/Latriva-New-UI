import { AiWeakPoint } from '@core/api/ai-api.models';
import { groupPoints, priorityOf, rankChapters } from './weak-chapters.service';

const point = (
  id: number,
  book: string,
  fail: number,
  pass: number,
  chapter: number | null = null,
): AiWeakPoint => ({
  id,
  phone: 'p',
  source: 'quiz_failure',
  book_name: book,
  page: '[1]',
  chapter_title: chapter ? `Chapter ${chapter}` : null,
  chapter_number: chapter,
  original_question: `Question ${id}`,
  fail_count: fail,
  pass_count: pass,
  last_seen: `2026-12-0${id}T10:00:00`,
  created_at: '2026-12-01T10:00:00',
});

describe('WeakChaptersService', () => {
  it('ranks by priority bands', () => {
    expect(priorityOf(48)).toBe('high');
    expect(priorityOf(60)).toBe('medium');
    expect(priorityOf(69)).toBe('medium');
    expect(priorityOf(70)).toBe('low');
  });

  it('groups weak points by book and chapter', () => {
    const list = groupPoints(
      [
        point(1, 'Basic_Surgery', 2, 1),
        point(2, 'Basic_Surgery', 1, 0),
        point(3, 'GIT_1', 1, 3, 4),
      ],
      () => undefined,
    );
    expect(list.length).toBe(2);
    const [whole, chapter] = list;
    expect(whole.book.title).toBe('Basic Surgery');
    expect(whole.chapter).toEqual({ id: '', number: 0, title: 'Basic Surgery' });
    expect(whole.missed).toBe(3);
    expect(whole.answered).toBe(4);
    expect(whole.accuracy).toBe(25);
    expect(whole.priority).toBe('high');
    expect(whole.lastPracticed).toBe('2026-12-02');
    expect(whole.topics).toEqual(['Question 1', 'Question 2']);
    expect(chapter.chapter).toEqual({ id: 'GIT_1::4', number: 4, title: 'Chapter 4' });
    expect(chapter.accuracy).toBe(75);
  });

  it("puts the server's ranking first, then the lowest accuracy", () => {
    const list = groupPoints(
      [point(1, 'A', 1, 3, 1), point(2, 'B', 3, 1, 2), point(3, 'C', 1, 1, 5)],
      () => undefined,
    );
    expect(rankChapters(list, []).map((c) => c.book.id)).toEqual(['B', 'C', 'A']);
    expect(
      rankChapters(list, [{ book_name: 'A', chapter_number: 1 }]).map((c) => c.book.id),
    ).toEqual(['A', 'B', 'C']);
  });
});
