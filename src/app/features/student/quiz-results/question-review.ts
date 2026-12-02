import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { Chapter, LibraryBook, QuizQuestion } from '@core/data/quiz.models';
import { Icon } from '@shared/components/icon/icon';

const LETTERS = 'ABCDEFGH';

/** One row of the results breakdown: question + right/wrong badge, opening to the answers. */
@Component({
  selector: 'app-question-review',
  imports: [RouterLink, TranslocoDirective, Icon],
  templateUrl: './question-review.html',
  styleUrl: './question-review.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-wrong]': '!correct()',
    '[class.is-open]': 'expanded()',
  },
})
export class QuestionReview {
  readonly question = input.required<QuizQuestion>();
  /** 1-based position in the quiz. */
  readonly number = input.required<number>();
  /** Option the student picked, `null` if skipped. */
  readonly picked = input.required<number | null>();
  readonly correct = input.required<boolean>();
  readonly book = input<LibraryBook>();
  readonly chapter = input<Chapter>();
  readonly expanded = input(false);
  /** Where "Ask AI about this" goes. */
  readonly askLink = input.required<string>();
  readonly toggle = output<void>();

  protected readonly letters = LETTERS;
}
