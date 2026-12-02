import { TestBed } from '@angular/core/testing';
import { QUIZ_LIMITS, QuizService } from './quiz.service';

describe('QuizService', () => {
  let quiz: QuizService;

  beforeEach(() => {
    quiz = TestBed.inject(QuizService);
  });

  it('starts with the Stitch selection', () => {
    expect(quiz.books().map((b) => b.id)).toEqual(['biology-10', 'physics-10']);
    expect(quiz.chapters().map((c) => c.title)).toEqual([
      'Cell Division',
      'Photosynthesis',
      "Newton's Laws",
    ]);
    expect(quiz.maxQuestions()).toBe(15);
    expect(quiz.questions()).toBe(10);
    expect(quiz.minutes()).toBe(12);
    expect(quiz.ready()).toBe(true);
  });

  it('drops the chapters of a removed book', () => {
    quiz.toggleBook('physics-10');
    expect(quiz.chapters().map((c) => c.id)).toEqual(['biology-10-2', 'biology-10-4']);
    quiz.toggleBook('physics-10');
    expect(quiz.chapters().length).toBe(2);
  });

  it('caps the question count by chapters and plan', () => {
    quiz.setChapters(['biology-10-1']);
    expect(quiz.maxQuestions()).toBe(QUIZ_LIMITS.min);
    expect(quiz.questions()).toBe(5);

    quiz.setChapters(quiz.library()[0].chapters.map((c) => c.id));
    expect(quiz.maxQuestions()).toBe(QUIZ_LIMITS.planCap);
    quiz.setQuestions(99);
    expect(quiz.questions()).toBe(QUIZ_LIMITS.planCap);
  });

  it('is not ready without chapters', () => {
    quiz.setChapters([]);
    expect(quiz.ready()).toBe(false);
  });
});
