import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { StudentSummary } from '@core/data/monitoring.models';
import { Avatar } from '@shared/components/avatar/avatar';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { ProgressBar } from '@shared/components/progress-bar/progress-bar';
import { injectPlural } from '@shared/utils/plural';
import { hm, STATUS_TONE } from '../monitoring';

/**
 * One linked student in the overview grid: status, accuracy with its weekly change, week
 * figures and a link to the details page. Texts come from the `monitoring` scope of the page.
 *   <li appStudentCard [student]="s" [link]="['/teacher/students', s.id]"></li>
 */
@Component({
  selector: 'li[appStudentCard]',
  imports: [RouterLink, TranslocoDirective, Avatar, Button, Icon, ProgressBar],
  templateUrl: './student-card.html',
  styleUrl: './student-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card' },
})
export class StudentCard {
  readonly student = input.required<StudentSummary>();
  readonly link = input.required<readonly string[]>();

  protected readonly plural = injectPlural();
  protected readonly statusTone = STATUS_TONE;
  protected readonly hm = hm;

  /** "+4%" / "-5%". */
  protected signed(value: number): string {
    return (value > 0 ? '+' : '') + value + '%';
  }
}
