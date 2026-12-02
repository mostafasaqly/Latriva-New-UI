import { TestBed } from '@angular/core/testing';
import { QUIZ_LIMITS, QuizService } from './quiz.service';

describe('QuizService', () => {
  let quiz: QuizService;

  beforeEach(() => {
    sessionStorage.clear();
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

  it('starts a quiz with questions spread over the chapters', () => {
    quiz.start();
    const session = quiz.session()!;
    expect(session.questions.length).toBe(10);
    expect(session.questions.slice(0, 3).map((q) => q.chapterId)).toEqual([
      'biology-10-2',
      'biology-10-4',
      'physics-10-2',
    ]);
    expect(session.questions[2].text).toContain('2 kg object');
    expect(session.answers.every((a) => a === null)).toBe(true);
  });

  it('records answers, moves between questions and keeps them after finishing', () => {
    quiz.start();
    quiz.answer(2);
    quiz.goTo(1);
    quiz.answer(0);
    quiz.goTo(99);
    expect(quiz.session()!.current).toBe(9);
    expect(quiz.session()!.answers.slice(0, 2)).toEqual([2, 0]);

    quiz.finish();
    quiz.answer(1); // ignored once finished
    expect(quiz.session()!.answers[9]).toBeNull();
    expect(JSON.parse(sessionStorage.getItem('latriva.quiz')!).finishedAt).toBeTruthy();

    quiz.ensureSession(); // a finished quiz is replaced by a new one
    expect(quiz.session()!.finishedAt).toBeUndefined();
    quiz.discard();
    expect(quiz.session()).toBeNull();
  });

  it('retries the same questions from a clean start', () => {
    quiz.start();
    const questions = quiz.session()!.questions;
    quiz.answer(1);
    quiz.goTo(3);
    quiz.finish();

    quiz.retry();
    const again = quiz.session()!;
    expect(again.questions).toEqual(questions);
    expect(again.answers.every((a) => a === null)).toBe(true);
    expect(again.current).toBe(0);
    expect(again.finishedAt).toBeUndefined();
  });
});
