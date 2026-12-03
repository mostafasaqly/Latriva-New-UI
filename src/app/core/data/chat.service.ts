import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { AiApi } from '@core/api/ai-api';
import { AiMessage, AiSession } from '@core/api/ai-api.models';
import { AiUser } from '@core/api/ai-user';
import { AssistantAnswer, Book, ChatMessage, Conversation, SourceRef } from './chat.models';
import { bookTitle, LibraryService } from './library.service';

/**
 * What the AI service does not keep about a chat: its book, a new name, and whether it was
 * removed. Kept in localStorage until the API can store them.
 */
interface LocalMeta {
  readonly bookId?: string;
  readonly title?: string;
  readonly hidden?: boolean;
}

const META_KEY = 'latriva.chat.meta';
/** Earlier messages sent with each question (the server does not remember the chat). */
const HISTORY_LIMIT = 12;

/**
 * Conversations of the "AI Chat with Books" page, on the AI service: chats are its sessions
 * (`/users/{phone}/sessions`), messages come from `/sessions/{id}/messages`, answers stream from
 * `/ask/stream`. Attached files and in-chat quiz answers stay in the browser.
 */
@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly api = inject(AiApi);
  private readonly aiUser = inject(AiUser);
  private readonly lib = inject(LibraryService);

  private readonly _conversations = signal<Conversation[]>([]);
  private readonly _thinking = signal<string | null>(null);
  private readonly _busy = signal<string | null>(null);
  private readonly _quizAnswers = signal<Readonly<Record<string, number>>>({});
  private readonly _error = signal<string | null>(null);
  private readonly _loading = signal(false);
  private readonly loaded = new Set<string>();
  private meta: Record<string, LocalMeta> = readMeta();
  /** Cancels the answer that is arriving. */
  private controller: AbortController | null = null;
  private nextId = 0;

  readonly books = computed<readonly Book[]>(() =>
    this.lib.books().map((b) => ({ id: b.id, title: b.title })),
  );
  /** Newest first, without the removed ones. */
  readonly conversations = computed(() =>
    [...this._conversations()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  );
  /** Id of the conversation waiting for a reply, if any. */
  readonly thinking = this._thinking.asReadonly();
  /** Id of the conversation whose answer is still arriving, if any. */
  readonly busy = this._busy.asReadonly();
  /** Option picked for each in-chat quiz question, by message id. */
  readonly quizAnswers = this._quizAnswers.asReadonly();
  /** Id of the conversation whose last question failed, if any. */
  readonly error = this._error.asReadonly();
  readonly loading = this._loading.asReadonly();

  constructor() {
    // Load the chats of whoever is signed in.
    effect(() => {
      const phone = this.aiUser.phone();
      untracked(() => {
        this._conversations.set([]);
        this.loaded.clear();
        if (phone) void this.loadConversations();
      });
    });

    // Chats read before the library arrived have no book yet: give them the first one.
    effect(() => {
      const first = this.lib.books()[0]?.id;
      if (!first) return;
      untracked(() =>
        this._conversations.update((list) =>
          list.some((c) => !c.bookId)
            ? list.map((c) => (c.bookId ? c : { ...c, bookId: first }))
            : list,
        ),
      );
    });
  }

  book(id: string): Book | undefined {
    return (
      this.books().find((book) => book.id === id) ?? (id ? { id, title: bookTitle(id) } : undefined)
    );
  }

  conversation(id: string): Conversation | undefined {
    return this._conversations().find((c) => c.id === id);
  }

  async loadConversations(): Promise<void> {
    this._loading.set(true);
    try {
      const phone = await this.aiUser.ensure();
      const sessions = await this.api.sessions(phone);
      this._conversations.set(
        sessions.filter((s) => !this.meta[s.id]?.hidden).map((s) => this.toConversation(s)),
      );
    } catch {
      // Keeps the list empty; the page still lets the student start a chat.
    } finally {
      this._loading.set(false);
    }
  }

  /** Reads the messages of a chat the first time it is opened. */
  async loadMessages(id: string): Promise<void> {
    if (this.loaded.has(id)) return;
    this.loaded.add(id);
    try {
      const messages = await this.api.messages(id);
      this.patch(id, (c) => ({
        // Messages sent while loading stay after the stored ones.
        messages: [...messages.map((m, i) => toMessage(m, `${id}-${i}`)), ...c.messages],
      }));
    } catch {
      this.loaded.delete(id);
    }
  }

  async create(bookId: string, title: string): Promise<string> {
    const phone = await this.aiUser.ensure();
    const session = await this.api.createSession(phone, title);
    this.saveMeta(session.id, { bookId });
    this.loaded.add(session.id);
    this._conversations.update((list) => [this.toConversation(session), ...list]);
    return session.id;
  }

  /** Renamed in this browser only: the API has no endpoint for it yet. */
  rename(id: string, title: string): void {
    const clean = title.trim();
    if (!clean) return;
    this.saveMeta(id, { title: clean });
    this.patch(id, () => ({ title: clean }));
  }

  /** Hidden in this browser only: the API has no endpoint to delete a session yet. */
  remove(id: string): void {
    this.saveMeta(id, { hidden: true });
    this._conversations.update((list) => list.filter((c) => c.id !== id));
  }

  setBook(id: string, bookId: string): void {
    this.saveMeta(id, { bookId });
    this.patch(id, () => ({ bookId }));
  }

  /** Shown in the chat only: the API has no upload endpoint yet. */
  attach(id: string, file: File): void {
    this.append(id, { id: this.uid('m'), kind: 'file', name: file.name, size: file.size });
  }

  answerQuiz(messageId: string, option: number): void {
    this._quizAnswers.update((answers) =>
      messageId in answers ? answers : { ...answers, [messageId]: option },
    );
  }

  /** Stops the answer that is arriving; what came so far stays in the chat. */
  stop(): void {
    this.controller?.abort();
  }

  /** Sends a question and streams the answer into the chat. */
  async send(id: string, text: string, useGeneralKnowledge: boolean): Promise<void> {
    const clean = text.trim();
    const conversation = this.conversation(id);
    if (!clean || !conversation || this._busy()) return;
    // The library may have arrived after the chat was read.
    const bookId = conversation.bookId || this.lib.books()[0]?.id;
    if (!bookId) {
      this._error.set(id);
      return;
    }
    if (bookId !== conversation.bookId) this.patch(id, () => ({ bookId }));

    const history = conversation.messages.flatMap((m) =>
      m.kind === 'user'
        ? [{ role: 'user', content: m.text }]
        : m.kind === 'answer'
          ? [{ role: 'assistant', content: m.intro }]
          : [],
    );
    this.append(id, { id: this.uid('m'), kind: 'user', text: clean });
    this._thinking.set(id);
    this._busy.set(id);
    this._error.set(null);

    const answerId = this.uid('m');
    // Sources arrive before the first token of the answer.
    let pendingSources: SourceRef[] = [];
    let answer: AssistantAnswer | null = null;
    const update = (change: (a: AssistantAnswer) => AssistantAnswer) => {
      const next = change(answer ?? { id: answerId, kind: 'answer', intro: '', sources: [] });
      if (!answer) {
        this.append(id, next);
        this._thinking.set(null);
      } else {
        this.replace(id, next);
      }
      answer = next;
    };

    const controller = new AbortController();
    this.controller = controller;
    try {
      const phone = await this.aiUser.ensure();
      await this.api.askStream(
        {
          question: clean,
          selected_books: [bookId],
          history: history.slice(-HISTORY_LIMIT),
          session_id: id,
          use_general_knowledge: useGeneralKnowledge,
          phone,
        },
        (event) => {
          if (event.type === 'meta') {
            const sources = event.sources.map(toSource);
            if (answer) update((a) => ({ ...a, sources }));
            else pendingSources = sources;
          } else {
            update((a) => ({
              ...a,
              intro: a.intro + event.token,
              sources: a.sources.length ? a.sources : pendingSources,
            }));
          }
        },
        controller.signal,
      );
      if (!answer && !controller.signal.aborted) throw new Error('Empty answer');
    } catch {
      this._error.set(id);
    } finally {
      if (this.controller === controller) this.controller = null;
      this._thinking.set(null);
      this._busy.set(null);
      this.patch(id, () => ({ updatedAt: new Date().toISOString() }));
    }
  }

  private toConversation(session: AiSession): Conversation {
    const meta = this.meta[session.id] ?? {};
    return {
      id: session.id,
      title: meta.title ?? session.name,
      bookId: meta.bookId ?? this.lib.books()[0]?.id ?? '',
      updatedAt: toIso(session.updated_at),
      messages: [],
    };
  }

  private saveMeta(id: string, change: LocalMeta): void {
    this.meta = { ...this.meta, [id]: { ...this.meta[id], ...change } };
    try {
      localStorage.setItem(META_KEY, JSON.stringify(this.meta));
    } catch {
      // Storage unavailable: the change lasts for this visit.
    }
  }

  private append(id: string, message: ChatMessage): void {
    this.patch(id, (c) => ({
      messages: [...c.messages, message],
      updatedAt: new Date().toISOString(),
    }));
  }

  private replace(id: string, message: ChatMessage): void {
    this.patch(id, (c) => ({
      messages: c.messages.map((m) => (m.id === message.id ? message : m)),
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

function toSource(bookName: string): SourceRef {
  return { bookId: bookName };
}

/** Stored messages have no sources: the server keeps only the text. */
function toMessage(message: AiMessage, id: string): ChatMessage {
  return message.role === 'user'
    ? { id, kind: 'user', text: message.content }
    : { id, kind: 'answer', intro: message.content, sources: [] };
}

/** The server sends local times without a zone ("2026-12-03T11:25:18"): they are UTC. */
function toIso(value: string): string {
  return /[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : value.replace(' ', 'T') + 'Z';
}

function readMeta(): Record<string, LocalMeta> {
  try {
    const raw = localStorage.getItem(META_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LocalMeta>) : {};
  } catch {
    return {};
  }
}
