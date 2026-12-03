import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { AI_STREAM_IDLE_MS, AiApi } from './ai-api';
import { AskStreamEvent } from './ai-api.models';

/** A response whose body sends `chunks`, then stays open until the request is aborted. */
function openStream(chunks: string[], signal: AbortSignal): Response {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk));
      signal.addEventListener('abort', () => controller.error(new DOMException('', 'AbortError')));
    },
  });
  return new Response(body, { status: 200 });
}

describe('AiApi.askStream', () => {
  let api: AiApi;
  const request = {
    question: 'Q',
    selected_books: ['B'],
    history: [],
    use_general_knowledge: false,
  };

  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: RequestInit) =>
        openStream(['data: {"token":"Hi"}\n\n'], init.signal!),
      ),
    );
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), { provide: AI_STREAM_IDLE_MS, useValue: 30 }],
    });
    api = TestBed.inject(AiApi);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('fails when the server goes quiet, after passing on what came', async () => {
    const events: AskStreamEvent[] = [];
    await expect(api.askStream(request, (e) => events.push(e))).rejects.toThrow('stalled');
    expect(events).toEqual([{ type: 'token', token: 'Hi' }]);
  });

  it('stops quietly when the caller aborts', async () => {
    const controller = new AbortController();
    const done = api.askStream(request, () => controller.abort(), controller.signal);
    await expect(done).resolves.toBeUndefined();
  });
});
