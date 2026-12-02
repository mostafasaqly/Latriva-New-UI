import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { PlanKind, PlanSession } from '@core/data/analytics.models';
import { AnalyticsService } from '@core/data/analytics.service';
import { QuizService } from '@core/data/quiz.service';
import { LanguageService } from '@core/i18n/language.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { IconName } from '@shared/components/icon/icons';
import { injectPlural } from '@shared/utils/plural';
import { Tone } from '@shared/utils/tone';

const LOOK: Record<PlanKind, { icon: IconName; tone: Tone }> = {
  review: { icon: 'calendar', tone: 'primary' },
  quiz: { icon: 'play', tone: 'primary' },
  chat: { icon: 'chat', tone: 'warning' },
  flashcards: { icon: 'layers', tone: 'success' },
};

/** Next week's plan: one session a day from tomorrow; each can be ticked off. */
@Component({
  selector: 'app-study-plan',
  imports: [TranslocoDirective, Button, Icon],
  templateUrl: './study-plan.html',
  styleUrl: './study-plan.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card' },
})
export class StudyPlan {
  private readonly analytics = inject(AnalyticsService);
  private readonly quiz = inject(QuizService);
  private readonly router = inject(Router);
  private readonly language = inject(LanguageService).language;

  protected readonly plural = injectPlural();
  protected readonly look = LOOK;
  protected readonly done = signal<ReadonlySet<string>>(new Set());

  protected readonly sessions = computed(() => {
    const format = new Intl.DateTimeFormat(this.language(), { weekday: 'long' });
    const today = new Date();
    return this.analytics.data().plan.map((session, i) => ({
      ...session,
      day: format.format(
        new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1, 12),
      ),
      ref: session.chapterId ? this.analytics.chapter(session.chapterId) : undefined,
    }));
  });

  protected readonly total = computed(() => {
    const minutes = this.sessions().reduce((sum, s) => sum + s.minutes, 0);
    return { h: Math.floor(minutes / 60), m: minutes % 60 };
  });

  /** First session not ticked off yet. */
  protected readonly next = computed(() => this.sessions().find((s) => !this.done().has(s.id)));

  protected toggle(id: string): void {
    this.done.update((done) => {
      const next = new Set(done);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  protected start(session: PlanSession): void {
    const home = ROLE_HOME.student;
    const ref = session.chapterId ? this.analytics.chapter(session.chapterId) : undefined;
    if (session.kind === 'quiz') {
      if (ref) this.quiz.focusChapter(ref.book.id, ref.chapter.id);
      void this.router.navigate([home, 'quiz'], { queryParams: ref ? { step: 4 } : {} });
    } else {
      void this.router.navigate([home, session.kind === 'chat' ? 'chat' : 'daily-review']);
    }
  }
}
