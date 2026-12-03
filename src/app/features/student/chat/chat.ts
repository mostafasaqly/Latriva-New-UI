import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  computed,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { map } from 'rxjs';
import { ROLE_HOME } from '@core/auth/role';
import { ChatService } from '@core/data/chat.service';
import { LanguageService } from '@core/i18n/language.service';
import { Icon } from '@shared/components/icon/icon';
import { LanguageSwitch } from '@shared/components/language-switch/language-switch';
import { injectIsDown } from '@shared/utils/media-query';
import { AnswerMessage } from './answer-message';
import { ChatComposer } from './chat-composer';
import { ChatContext } from './chat-context';
import { ChatHistory } from './chat-history';
import { QuizMessage } from './quiz-message';

/**
 * "AI Chat with Books" (Stitch: "AI Chat"). Full-screen page with its own history column instead
 * of the app sidebar. The open conversation is the `c` query parameter.
 */
@Component({
  selector: 'app-student-chat',
  imports: [
    RouterLink,
    TranslocoDirective,
    Icon,
    LanguageSwitch,
    AnswerMessage,
    ChatComposer,
    ChatContext,
    ChatHistory,
    QuizMessage,
  ],
  providers: [provideTranslocoScope('student')],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'historyOpen.set(false)' },
})
export class Chat {
  private readonly chat = inject(ChatService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly transloco = inject(TranslocoService);
  private readonly language = inject(LanguageService).language;
  private readonly injector = inject(Injector);
  private readonly thread = viewChild<ElementRef<HTMLElement>>('thread');

  protected readonly home = ROLE_HOME.student;
  protected readonly quizLink = `${ROLE_HOME.student}/quiz`;
  protected readonly books = this.chat.books;
  protected readonly conversations = this.chat.conversations;
  protected readonly quizAnswers = this.chat.quizAnswers;

  /** Below `md` the history becomes a drawer. */
  protected readonly isCompact = injectIsDown('md');
  protected readonly historyOpen = signal(false);
  protected readonly useGeneralKnowledge = signal(false);

  private readonly requestedId = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('c'))),
  );

  /** The conversation in the URL, or the most recent one. */
  protected readonly active = computed(() => {
    const id = this.requestedId();
    return (id && this.chat.conversation(id)) || this.conversations()[0];
  });
  protected readonly bookTitle = computed(
    () => this.chat.book(this.active()?.bookId ?? '')?.title ?? '',
  );
  protected readonly thinking = computed(() => this.chat.thinking() === this.active()?.id);
  protected readonly busy = computed(
    () => !!this.chat.busy() && this.chat.busy() === this.active()?.id,
  );
  protected readonly failed = computed(
    () => !!this.active() && this.chat.error() === this.active()?.id,
  );

  constructor() {
    // An answer still arriving is not wanted once the student leaves the page.
    inject(DestroyRef).onDestroy(() => this.chat.stop());
    // Messages of a chat are read from the server the first time it is shown.
    effect(() => {
      const id = this.active()?.id;
      if (id) void this.chat.loadMessages(id);
    });
  }

  protected open(id: string): void {
    this.historyOpen.set(false);
    void this.router.navigate([], { queryParams: { c: id }, replaceUrl: true });
  }

  protected async newChat(): Promise<void> {
    const bookId = this.active()?.bookId ?? this.books()[0]?.id ?? '';
    try {
      this.open(await this.chat.create(bookId, this.transloco.translate('student.chat.untitled')));
    } catch {
      // The AI service is unreachable: the history stays as it was.
    }
  }

  protected rename(event: { id: string; title: string }): void {
    this.chat.rename(event.id, event.title);
  }

  protected remove(id: string): void {
    const wasActive = this.active()?.id === id;
    this.chat.remove(id);
    if (wasActive && this.conversations()[0]) this.open(this.conversations()[0].id);
  }

  protected setBook(bookId: string): void {
    const active = this.active();
    if (active) this.chat.setBook(active.id, bookId);
  }

  protected async send(text: string): Promise<void> {
    let id = this.active()?.id;
    try {
      if (!id) {
        id = await this.chat.create(this.books()[0]?.id ?? '', text.slice(0, 40));
        this.open(id);
      }
    } catch {
      return;
    }
    const sending = this.chat.send(id, text, this.useGeneralKnowledge());
    this.scrollToEnd();
    await sending;
    this.scrollToEnd();
  }

  protected stop(): void {
    this.chat.stop();
  }

  protected attach(file: File): void {
    const id = this.active()?.id;
    if (!id) return;
    this.chat.attach(id, file);
    this.scrollToEnd();
  }

  protected answerQuiz(messageId: string, option: number): void {
    this.chat.answerQuiz(messageId, option);
  }

  /** "2.4 MB" in the UI language. */
  protected fileSize(bytes: number): string {
    const mb = bytes / (1024 * 1024);
    const format = new Intl.NumberFormat(this.language(), { maximumFractionDigits: 1 });
    return mb >= 1 ? `${format.format(mb)} MB` : `${format.format(Math.max(1, bytes / 1024))} KB`;
  }

  /** Keep the newest message in view after sending and after the reply arrives. */
  private scrollToEnd(): void {
    const scroll = () => {
      const el = this.thread()?.nativeElement;
      el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    };
    afterNextRender(scroll, { injector: this.injector });
  }
}
