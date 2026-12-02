import { TestBed } from '@angular/core/testing';
import { ChatService } from './chat.service';

describe('ChatService', () => {
  let chat: ChatService;

  beforeEach(() => {
    vi.useFakeTimers();
    chat = TestBed.inject(ChatService);
  });

  afterEach(() => vi.useRealTimers());

  it('lists conversations newest first', () => {
    const dates = chat.conversations().map((c) => c.updatedAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('sends a message, shows thinking, then appends a reply', () => {
    const id = chat.create('biology-10', 'Test');
    chat.send(id, '  Hello  ', false);

    expect(chat.conversation(id)?.messages).toEqual([
      expect.objectContaining({ kind: 'user', text: 'Hello' }),
    ]);
    expect(chat.thinking()).toBe(id);

    vi.runAllTimers();
    expect(chat.thinking()).toBeNull();
    expect(chat.conversation(id)?.messages.at(-1)?.kind).toBe('answer');
  });

  it('ignores empty messages and keeps the first quiz answer', () => {
    const id = chat.create('biology-10', 'Test');
    chat.send(id, '   ', false);
    expect(chat.conversation(id)?.messages).toEqual([]);

    chat.answerQuiz('q1', 2);
    chat.answerQuiz('q1', 0);
    expect(chat.quizAnswers()['q1']).toBe(2);
  });

  it('renames (ignoring blanks) and removes', () => {
    const id = chat.create('biology-10', 'Old');
    chat.rename(id, '   ');
    expect(chat.conversation(id)?.title).toBe('Old');
    chat.rename(id, 'New');
    expect(chat.conversation(id)?.title).toBe('New');
    chat.remove(id);
    expect(chat.conversation(id)).toBeUndefined();
  });
});
