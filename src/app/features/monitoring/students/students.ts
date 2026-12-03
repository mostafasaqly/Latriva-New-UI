import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { injectMonitorRole } from '../monitoring';
import { StudentList } from '../student-list/student-list';

/**
 * Teacher "Students" / parent "Children" page. Stitch has no screen for it: it is the student
 * list of the overview on its own, with a shortcut to link another student.
 */
@Component({
  selector: 'app-monitoring-students',
  imports: [RouterLink, TranslocoDirective, Button, Icon, StudentList],
  // Texts in public/i18n/monitoring/<lang>.json.
  providers: [provideTranslocoScope('monitoring')],
  template: `
    <ng-container *transloco="let t; prefix: 'monitoring.students'">
      <header class="intro">
        <div>
          <h1 class="intro__title">{{ t('title.' + role) }}</h1>
          <p class="intro__text">{{ t('subtitle.' + role) }}</p>
        </div>
        <a appButton size="sm" class="intro__cta" [routerLink]="linkRequests">
          <app-icon name="plus" [size]="16" />
          {{ t('add.' + role) }}
        </a>
      </header>
      <app-student-list />
    </ng-container>
  `,
  styles: `
    @use 'mixins' as mx;

    :host {
      display: flex;
      flex-direction: column;
      gap: 24px;
      container: page / inline-size;
    }

    .intro {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .intro__title {
      @include mx.type(2xl, bold);
      letter-spacing: -0.025em;
      color: var(--color-text);
    }

    .intro__text {
      @include mx.type(sm);
      margin-top: 4px;
      color: var(--color-text-muted);
    }

    .intro__cta {
      gap: 6px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonitoringStudents {
  protected readonly role = injectMonitorRole();
  protected readonly linkRequests = `${ROLE_HOME[this.role]}/link-requests`;
}
