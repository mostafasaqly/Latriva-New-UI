import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { ROLE_HOME } from '@core/auth/role';
import { MonitoringService } from '@core/data/monitoring.service';
import { Button } from '@shared/components/button/button';
import { Icon } from '@shared/components/icon/icon';
import { Segmented, SegmentedItem } from '@shared/components/segmented/segmented';
import { injectPlural } from '@shared/utils/plural';
import { injectMonitorRole, STATUS_FILTERS, StatusFilter, STUDENTS_PATH } from '../monitoring';
import { StudentCard } from './student-card';

type Translate = (key: string, params?: Record<string, unknown>) => string;

/**
 * Linked students with search, grade and performance filters, as cards linking to the details
 * page. Used on the overview and on the Students / Children page. Texts come from the
 * `monitoring` scope of the page.
 */
@Component({
  selector: 'app-student-list',
  imports: [TranslocoDirective, Button, Icon, Segmented, StudentCard],
  templateUrl: './student-list.html',
  styleUrl: './student-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StudentList {
  protected readonly role = injectMonitorRole();
  protected readonly detailsBase = `${ROLE_HOME[this.role]}/${STUDENTS_PATH[this.role]}`;
  protected readonly plural = injectPlural();

  private readonly students = inject(MonitoringService).students;

  protected readonly query = signal('');
  protected readonly grade = signal<number | null>(null);
  protected readonly status = signal<StatusFilter>('all');

  protected readonly grades = computed(() =>
    [...new Set(this.students().map((s) => s.grade))].sort((a, b) => a - b),
  );

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();
    const grade = this.grade();
    const status = this.status();
    return this.students().filter(
      (s) =>
        (!query || s.name.toLocaleLowerCase().includes(query)) &&
        (grade === null || s.grade === grade) &&
        (status === 'all' || s.status === status),
    );
  });

  protected readonly isFiltered = computed(
    () => this.query().trim() !== '' || this.grade() !== null || this.status() !== 'all',
  );

  protected statusItems(t: Translate): SegmentedItem[] {
    return STATUS_FILTERS.map((value) => ({ value, label: t('status.' + value) }));
  }

  protected setGrade(value: string): void {
    this.grade.set(value ? Number(value) : null);
  }

  protected setStatus(value: string): void {
    this.status.set(value as StatusFilter);
  }

  protected clearFilters(): void {
    this.query.set('');
    this.grade.set(null);
    this.status.set('all');
  }
}
