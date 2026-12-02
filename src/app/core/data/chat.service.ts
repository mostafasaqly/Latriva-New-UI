import { computed, Injectable, signal } from '@angular/core';
import { Book, ChatMessage, Conversation } from './chat.models';
import { BOOKS_MOCK, conversationsMock } from './mock/chat.mock';

/** Delay of the fake assistant reply, so the "thinking" state can be seen. */
const MOCK_REPLY_MS = 900;

/**
 * Conversations of the "AI Chat with Books" page.
 * TEMPORARY: everything lives in memory and replies are canned until the AI API exists.
 * Pages only call these methods and read the signals, so swapping in HTTP stays local to this file.
 */
@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly _conversations = signal<Conversation[]>(conversationsMock());
  private readonly _thinking = signal<string | null>(null);
  private readonly _quizAnswers = signal<Readonly<Record<string, number>>>({});
  private nextId = 0;

  readonly books = signal<readonly Book[]>(BOOKS_MOCK).asReadonly();
  /** Newest first. */
  readonly conversations = computed(() =>
    [...this._conversations()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  );
  /** Id of the conversation waiting for a reply, if any. */
  readonly thinking = this._thinking.asReadonly();
  /** Option picked for each in-chat quiz question, by message id. */
  readonly quizAnswers = this._quizAnswers.asReadonly();

  book(id: string): Book | undefined {
    return this.books().find((book) => book.id === id);
  }

  conversation(id: string): Conversation | undefined {
    return this._conversations().find((c) => c.id === id);
  }

  create(bookId: string, title: string): string {
    const id = this.uid('chat');
    this._conversations.update((list) => [
      { id, title, bookId, updatedAt: new Date().toISOString(), messages: [] },
      ...list,
    ]);
    return id;
  }

  rename(id: string, title: string): void {
    const clean = title.trim();
    if (clean) this.patch(id, () => ({ title: clean }));
  }

  remove(id: string): void {
    this._conversations.update((list) => list.filter((c) => c.id !== id));
  }

  setBook(id: string, bookId: string): void {
    this.patch(id, () => ({ bookId }));
  }

  attach(id: string, file: File): void {
    this.append(id, { id: this.uid('m'), kind: 'file', name: file.name, size: file.size });
  }

  answerQuiz(messageId: string, option: number): void {
    this._quizAnswers.update((answers) =>
      messageId in answers ? answers : { ...answers, [messageId]: option },
    );
  }

  send(id: string, text: string, useGeneralKnowledge: boolean): void {
    const clean = text.trim();
    const conversation = this.conversation(id);
    if (!clean || !conversation || this._thinking()) return;

    this.append(id, { id: this.uid('m'), kind: 'user', text: clean });
    this._thinking.set(id);

    setTimeout(() => {
      this.append(id, this.mockReply(conversation.bookId, useGeneralKnowledge));
      this._thinking.set(null);
    }, MOCK_REPLY_MS);
  }

  private mockReply(bookId: string, useGeneralKnowledge: boolean): ChatMessage {
    const title = this.book(bookId)?.title ?? 'your book';
    return {
      id: this.uid('m'),
      kind: 'answer',
      intro: useGeneralKnowledge
        ? `Here is a short answer using ${title} and general knowledge. The AI service is not connected yet, so this reply is a placeholder.`
        : `Here is what ${title} says about that. The AI service is not connected yet, so this reply is a placeholder.`,
      sources: [{ bookId, chapter: 1, section: 'Introduction', page: 3 }],
    };
  }

  private append(id: string, message: ChatMessage): void {
    this.patch(id, (c) => ({
      messages: [...c.messages, message],
      updatedAt: new Date().toISOString(),
    }));
  }

  private patch(id: string, change: (c: Conversation) => Partial<Conversation>): void {
    this._conversations.update((list) =>
      list.map((c) => (c.id === id ? { ...c, ...change(c) } : c)),
    );
  }

  private uid(prefix: string): string {
    return `${prefix}-${Date.now().toString(36)}-${this.nextId++}`;
  }
}
