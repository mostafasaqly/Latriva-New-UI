import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AiChapters,
  AiChunkCount,
  AiMessage,
  AiQuiz,
  AiQuizResults,
  AiReview,
  AiReviews,
  AiSession,
  AiUser,
  AiWeakChapters,
  AiWeakPoints,
  AskRequest,
  AskResponse,
  AskStreamEvent,
  QuizEvaluateRequest,
  QuizEvaluation,
  QuizGenerateRequest,
  WeakPointQuizRequest,
} from './ai-api.models';

/** Base URL of the AI service: set per build in `src/environments`. */
export const AI_API_URL = new InjectionToken<string>('AI_API_URL', {
  providedIn: 'root',
  factory: () => environment.aiApiUrl,
});

/** Longest pause between two parts of a streamed answer before it counts as failed. */
export const AI_STREAM_IDLE_MS = new InjectionToken<number>('AI_STREAM_IDLE_MS', {
  providedIn: 'root',
  factory: () => environment.aiStreamIdleMs,
});

/** Book name the server uses for "every book". */
export const ALL_BOOKS = 'all_books';

/** Typed calls to the AI service, one method per endpoint. */
@Injectable({ providedIn: 'root' })
export class AiApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(AI_API_URL);
  private readonly idleMs = inject(AI_STREAM_IDLE_MS);

  /* ---------- users and chat sessions ---------- */
  createUser(phone: string, name: string): Promise<AiUser> {
    return this.post('/users', { phone, name });
  }

  user(phone: string): Promise<AiUser> {
    return this.get(`/users/${enc(phone)}`);
  }

  sessions(phone: string): Promise<AiSession[]> {
    return this.get(`/users/${enc(phone)}/sessions`);
  }

  createSession(phone: string, name: string): Promise<AiSession> {
    return this.post(`/users/${enc(phone)}/sessions`, { name });
  }

  messages(sessionId: string): Promise<AiMessage[]> {
    return this.get(`/sessions/${enc(sessionId)}/messages`);
  }

  /* ---------- books ---------- */
  books(): Promise<string[]> {
    return this.get('/books');
  }

  chapters(book: string): Promise<AiChapters> {
    return this.get(`/books/${enc(book)}/chapters`);
  }

  /**
   * How many text passages the chosen chapters have (none = the whole book). A quiz cannot
   * have more questions than this. The server wants the chapters as one list: `1,2,3`.
   */
  chunkCount(book: string, chapters: readonly number[]): Promise<AiChunkCount> {
    return this.get(
      `/books/${enc(book)}/chapters/chunk-count`,
      new HttpParams().set('chapters', chapters.join(',')),
    );
  }

  bookReview(book: string, lang: string): Promise<AiReview> {
    return this.get(`/books/${enc(book)}/review`, new HttpParams().set('lang', lang));
  }

  chapterReview(book: string, chapter: number, lang: string): Promise<AiReview> {
    return this.get(
      `/books/${enc(book)}/chapters/${chapter}/review`,
      new HttpParams().set('lang', lang),
    );
  }

  /** Reviews already generated for a book (a listing: it never writes new ones). */
  reviews(book: string, lang: string): Promise<AiReviews> {
    return this.get(`/books/${enc(book)}/reviews`, new HttpParams().set('lang', lang));
  }

  /* ---------- AI chat ---------- */
  ask(request: AskRequest): Promise<AskResponse> {
    return this.post('/ask', request);
  }

  /**
   * `POST /ask/stream` (server-sent events): first the sources, then the answer token by
   * token. Uses fetch because HttpClient does not hand over a stream as it arrives.
   * Aborting `signal` stops it quietly (resolves); a server silent for too long rejects.
   */
  async askStream(
    request: AskRequest,
    onEvent: (event: AskStreamEvent) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    if (signal?.aborted) return;
    // Our own controller: aborted by the caller's signal, or by a server that goes quiet.
    const controller = new AbortController();
    const stop = () => controller.abort();
    signal?.addEventListener('abort', stop);
    let stalled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        stalled = true;
        controller.abort();
      }, this.idleMs);
    };

    try {
      wait();
      const response = await fetch(this.base + '/ask/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify(request),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        throw new Error(`ask/stream failed: ${response.status}`);
      }

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      for (;;) {
        wait();
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        // Events are separated by a blank line; keep an unfinished one for the next chunk.
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? '';
        for (const raw of events) {
          if (parseEvent(raw, onEvent) === 'done') return;
        }
      }
      if (buffer.trim()) parseEvent(buffer, onEvent);
    } catch (error) {
      if (stalled) throw new Error('ask/stream stalled');
      if (signal?.aborted) return;
      throw error;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
    }
  }

  /* ---------- quiz ---------- */
  generateQuiz(request: QuizGenerateRequest): Promise<AiQuiz> {
    return this.post('/quiz/generate', request);
  }

  generateWeakPointQuiz(request: WeakPointQuizRequest): Promise<AiQuiz> {
    return this.post('/quiz/generate/weak-points', request);
  }

  evaluate(request: QuizEvaluateRequest): Promise<QuizEvaluation> {
    return this.post('/quiz/evaluate', request);
  }

  quizResults(quizSessionId: string): Promise<AiQuizResults> {
    return this.get(`/quiz/${enc(quizSessionId)}/results`);
  }

  /* ---------- weak points ---------- */
  weakPoints(phone: string, limit = 50): Promise<AiWeakPoints> {
    return this.get(`/users/${enc(phone)}/weak-points`, new HttpParams().set('limit', limit));
  }

  /** The student's chapters ranked by failures (only points that have a chapter number). */
  weakChapters(phone: string, limit = 50): Promise<AiWeakChapters> {
    return this.get(`/users/${enc(phone)}/weak-chapters`, new HttpParams().set('limit', limit));
  }

  health(): Promise<{ status: string; books_loaded: number }> {
    return this.get('/health');
  }

  private get<T>(path: string, params?: HttpParams): Promise<T> {
    return firstValueFrom(this.http.get<T>(this.base + path, { params }));
  }

  private post<T>(path: string, body: unknown): Promise<T> {
    return firstValueFrom(this.http.post<T>(this.base + path, body));
  }
}

function enc(value: string): string {
  return encodeURIComponent(value);
}

function parseEvent(raw: string, onEvent: (event: AskStreamEvent) => void): 'done' | void {
  const data = raw
    .split(/\r?\n/)
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trimStart())
    .join('\n');
  if (!data) return;
  if (data === '[DONE]') return 'done';
  try {
    const payload = JSON.parse(data) as {
      token?: string;
      sources?: string[];
      from_books?: boolean;
    };
    if (typeof payload.token === 'string') onEvent({ type: 'token', token: payload.token });
    else if (payload.sources)
      onEvent({ type: 'meta', sources: payload.sources, fromBooks: !!payload.from_books });
  } catch {
    // Not JSON: ignore the event.
  }
}
