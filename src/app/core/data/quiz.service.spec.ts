import { TestBed } from '@angular/core/testing';
import { provideFakeAi, settle, TEST_PHONE } from '../../../testing/ai-api.fake';
import { optionIndex, QUIZ_LIMITS, QuizService, stripLetter } from './quiz.service';

const QUIZ = {
  quiz_session_id: 'qs-1',
  difficulty: 'medium',
  total_questions: 2,
  questions: [
    {
      id: 1,
      book_name: 'Basic_Surgery',
      page: '[3]',
      question: 'Q1?',
      options: ['A) one', 'B) two', 'C) three', 'D) four'],
    },
    {
      id: 2,
      book_name: 'Basic_Surgery',
      page: '[4]',
      question: 'Q2?',
      options: ['A) w', 'B) x', 'C) y', 'D) z'],
    },
  ],
};

describe('QuizService', () => {
  let quiz: QuizService;
  let api: ReturnType<typeof provideFakeAi>;

  beforeEach(async () => {
    sessionStorage.clear();
    api = provideFakeAi({ generateQuiz: vi.fn().mockResolvedValue(QUIZ) });
    quiz = TestBed.inject(QuizService);
    await settle();
  });

  it('lists the books of the AI service, without "all_books"', () => {
    expect(quiz.library().map((b) => b.id)).toEqual(['General_Surgery_2021', 'Basic_Surgery']);
    expect(quiz.library()[0].title).toBe('General Surgery 2021');
  });

  it('is ready with a book that has no chapters (the whole book)', () => {
    expect(quiz.ready()).toBe(false);
    quiz.toggleBook('Basic_Surgery');
    expect(quiz.wholeBooks().map((b) => b.id)).toEqual(['Basic_Surgery']);
    expect(quiz.ready()).toBe(true);
    expect(quiz.maxQuestions()).toBe(QUIZ_LIMITS.perChapter);
  });

  it('keeps the marked answers when finishing half fails, and sends only the rest again', async () => {
    let down = true;
    api.evaluate.mockImplementation(async ({ question_id }: { question_id: number }) => {
      if (question_id === 2 && down) throw new Error('down');
      return { question_id, is_correct: true, correct_answer: question_id === 1 ? 'B' : 'A' };
    });
    quiz.toggleBook('Basic_Surgery');
    await quiz.start();
    quiz.answer(1);
    quiz.goTo(1);
    quiz.answer(0);

    await expect(quiz.finish()).rejects.toThrow();
    expect(quiz.session()!.finishedAt).toBeUndefined();
    expect(quiz.session()!.questions.map((q) => q.marked)).toEqual([true, undefined]);
    quiz.goTo(0);
    quiz.answer(3); // already marked: stays
    expect(quiz.session()!.answers[0]).toBe(1);

    down = false;
    api.evaluate.mockClear();
    await quiz.finish();
    expect(api.evaluate).toHaveBeenCalledTimes(1);
    expect(api.evaluate).toHaveBeenCalledWith(expect.objectContaining({ question_id: 2 }));
    expect(quiz.session()!.finishedAt).toBeTruthy();
    expect(quiz.session()!.questions.map((q) => q.correctIndex)).toEqual([1, 0]);
  });

  it('asks for the passages of a choice only once', async () => {
    quiz.toggleBook('Basic_Surgery');
    await settle();
    quiz.toggleBook('Basic_Surgery');
    await settle();
    quiz.toggleBook('Basic_Surgery');
    await settle();
    expect(api.chunkCount).toHaveBeenCalledTimes(1);
  });

  it('warns when the books have fewer passages than questions', async () => {
    api.chunkCount.mockResolvedValue({ book_name: 'Basic_Surgery', available_chunks: 1 });
    quiz.toggleBook('Basic_Surgery');
    await settle();
    expect(api.chunkCount).toHaveBeenCalledWith('Basic_Surgery', []);
    expect(quiz.available()).toBe(1);
    expect(quiz.short()).toBe(true);
  });

  it('makes a weak-points quiz and "Try again" makes another one', async () => {
    api.generateWeakPointQuiz.mockResolvedValue(QUIZ);
    await quiz.startWeakPoints();
    expect(api.generateWeakPointQuiz).toHaveBeenCalledWith(
      expect.objectContaining({ phone: TEST_PHONE, num_questions: QUIZ_LIMITS.perChapter }),
    );
    expect(quiz.session()?.kind).toBe('weak');
    await quiz.retry();
    expect(api.generateWeakPointQuiz).toHaveBeenCalledTimes(2);
    expect(api.generateQuiz).not.toHaveBeenCalled();
  });

  it('asks the AI service for the quiz and maps its questions', async () => {
    quiz.toggleBook('Basic_Surgery');
    quiz.setDifficulty('hard');
    await quiz.start();

    expect(api.generateQuiz).toHaveBeenCalledWith({
      phone: TEST_PHONE,
      selected_books: ['Basic_Surgery'],
      selected_chapters: [],
      num_questions: 5,
      difficulty: 'hard',
    });
    const session = quiz.session()!;
    expect(session.remoteId).toBe('qs-1');
    expect(session.questions[0]).toEqual(
      expect.objectContaining({
        remoteId: 1,
        text: 'Q1?',
        options: ['one', 'two', 'three', 'four'],
        correctIndex: -1,
      }),
    );
    expect(session.answers).toEqual([null, null]);
    expect(quiz.status()).toBe('idle');
  });

  it('marks the answers on finish and keeps the right options', async () => {
    api.evaluate.mockImplementation(async ({ question_id }: { question_id: number }) => ({
      question_id,
      is_correct: question_id === 1,
      correct_answer: question_id === 1 ? 'B) two' : 'D) z',
      explanation: 'because',
    }));
    quiz.toggleBook('Basic_Surgery');
    await quiz.start();
    quiz.answer(1);
    quiz.goTo(1);
    quiz.answer(0);
    await quiz.finish();

    expect(api.evaluate).toHaveBeenCalledWith({
      quiz_session_id: 'qs-1',
      question_id: 1,
      student_answer: 'B',
    });
    expect(api.evaluate).toHaveBeenCalledWith({
      quiz_session_id: 'qs-1',
      question_id: 2,
      student_answer: 'A',
    });
    const session = quiz.session()!;
    expect(session.finishedAt).toBeTruthy();
    expect(session.questions.map((q) => q.correctIndex)).toEqual([1, 3]);
    expect(session.questions[0].explanation).toBe('because');

    quiz.answer(2); // ignored once finished
    expect(quiz.session()!.answers).toEqual([1, 0]);
  });

  it('shows the error state when the quiz cannot be made', async () => {
    api.generateQuiz.mockRejectedValue(new Error('down'));
    quiz.toggleBook('Basic_Surgery');
    await expect(quiz.start()).rejects.toThrow();
    expect(quiz.status()).toBe('error');
    expect(quiz.session()).toBeNull();
  });

  it('reads option letters and texts', () => {
    expect(stripLetter('C) Some text')).toBe('Some text');
    expect(optionIndex('B) two', ['one', 'two'])).toBe(1);
    expect(optionIndex('two', ['one', 'two'])).toBe(1);
  });
});
