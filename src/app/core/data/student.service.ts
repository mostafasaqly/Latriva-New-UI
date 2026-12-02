import { computed, Injectable, signal } from '@angular/core';
import { studentDashboardMock } from './mock/student.mock';
import { StudentDashboard } from './student.models';

/**
 * Data of the signed-in student. TEMPORARY: serves mock data until the API exists; pages
 * only read the signals, so switching to HTTP later does not touch them.
 */
@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly _dashboard = signal<StudentDashboard>(studentDashboardMock());

  readonly dashboard = this._dashboard.asReadonly();
  readonly dueCards = computed(() => this._dashboard().dueCards);
}
