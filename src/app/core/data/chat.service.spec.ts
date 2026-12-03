import { TestBed } from '@angular/core/testing';
import { AskStreamEvent } from '@core/api/ai-api.models';
import { provideFakeAi, settle, TEST_PHONE } from '../../../testing/ai-api.fake';
import { ChatService } from './chat.service';

const session = (id: string, updated: string) => ({
  id,
  phone: TEST_PHONE,
  name: `Chat ${id}`,
  created_at: updated,
  updated_at: updated,
});

describe('ChatService', () => {
  let chat: ChatService;
  let api: ReturnType<typeof provideFakeAi>;

  beforeEach(async () => {
    localStorage.clear();
    api = provideFakeAi({
      sessions: vi
        .fn()
        .mockResolvedValue([
          session('a', '2026-12-01T10:00:00'),
          session('b', '2026-12-02T10:00:00'),
        ]),
      createSession: vi.fn().mockResolvedValue(session('new', '2026-12-03T10:00:00')),
      messages: vi.fn().mockResolvedValue([
        { role: 'user', content: 'Hi', timestamp: '' },
        { role: 'assistant', content: 'Hello', timestamp: '' },
      ]),
      askStream: vi.fn(async (_req: unknown, onEvent: (e: AskStreamEvent) => void) => {
        onEvent({ type: 'meta', sources: ['Basic_Surgery'], fromBooks: true });
        onEvent({ type: 'token', token: 'Shock ' });
        onEvent({ type: 'token', token: 'is…' });
      }),
    });
    chat = TestBed.inject(ChatService);
    await settle();
  });

  it('lists the sessions of the user newest first', () => {
    expect(chat.conversations().map((c) => c.id)).toEqual(['b', 'a']);
    expect(chat.conversations()[0].updatedAt).toBe('2026-12-02T10:00:00Z');
  });

  it('reads the messages of a chat once', async () => {
    await chat.loadMessages('a');
    await chat.loadMessages('a');
    expect(api.messages).toHaveBeenCalledTimes(1);
    expect(chat.conversation('a')?.messages.map((m) => m.kind)).toEqual(['user', 'answer']);
  });

  it('streams the answer with the history and the book', async () => {
    const id = await chat.create('Basic_Surgery', 'Test');
    await chat.send(id, '  What is shock?  ', true);

    expect(api.askStream).toHaveBeenCalledWith(
      expect.objectContaining({
        question: 'What is shock?',
        selected_books: ['Basic_Surgery'],
        session_id: 'new',
        use_general_knowledge: true,
        history: [],
      }),
      expect.any(Function),
      expect.any(AbortSignal),
    );
    const messages = chat.conversation(id)!.messages;
    expect(messages[0]).toEqual(expect.objectContaining({ kind: 'user', text: 'What is shock?' }));
    expect(messages[1]).toEqual(
      expect.objectContaining({
        kind: 'answer',
        intro: 'Shock is…',
        sources: [{ bookId: 'Basic_Surgery' }],
      }),
    );
    expect(chat.busy()).toBeNull();
    expect(chat.error()).toBeNull();
  });

  it('stops an answer that is arriving and keeps what came', async () => {
    api.askStream.mockImplementation(
      (_req: unknown, onEvent: (e: AskStreamEvent) => void, signal: AbortSignal) =>
        new Promise<void>((resolve) => {
          onEvent({ type: 'token', token: 'Partial' });
          signal.addEventListener('abort', () => resolve());
        }),
    );
    const sending = chat.send('a', 'Hello', false);
    await settle();
    expect(chat.busy()).toBe('a');
    chat.stop();
    await sending;
    expect(chat.busy()).toBeNull();
    expect(chat.error()).toBeNull();
    const last = chat.conversation('a')!.messages.at(-1)!;
    expect(last.kind === 'answer' && last.intro).toBe('Partial');
  });

  it('flags a failed answer', async () => {
    api.askStream.mockRejectedValue(new Error('down'));
    await chat.send('a', 'Hello', false);
    expect(chat.error()).toBe('a');
    expect(chat.thinking()).toBeNull();
  });

  it('renames (ignoring blanks) and hides chats in this browser', () => {
    chat.rename('a', '   ');
    expect(chat.conversation('a')?.title).toBe('Chat a');
    chat.rename('a', 'New');
    expect(chat.conversation('a')?.title).toBe('New');
    chat.remove('a');
    expect(chat.conversation('a')).toBeUndefined();
    expect(JSON.parse(localStorage.getItem('latriva.chat.meta')!)['a']).toEqual({
      title: 'New',
      hidden: true,
    });
  });

  it('keeps the first in-chat quiz answer', () => {
    chat.answerQuiz('q1', 2);
    chat.answerQuiz('q1', 0);
    expect(chat.quizAnswers()['q1']).toBe(2);
  });
});
