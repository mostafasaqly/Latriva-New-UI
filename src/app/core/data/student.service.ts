import { computed, inject, Injectable, signal } from '@angular/core';
import { studentDashboardMock } from './mock/student.mock';
import { StudentSettingsService } from './student-settings.service';
import { StudentDashboard } from './student.models';

/**
 * Data of the signed-in student. TEMPORARY: serves mock data until the API exists; pages
 * only read the signals, so switching to HTTP later does not touch them.
 * The daily goal comes from the student's settings.
 */
@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly _dashboard = signal<StudentDashboard>(studentDashboardMock());
  private readonly dailyGoal = inject(StudentSettingsService).dailyGoal;

  readonly dashboard = computed<StudentDashboard>(() => ({
    ...this._dashboard(),
    dailyGoalMinutes: this.dailyGoal(),
  }));
  readonly dueCards = computed(() => this._dashboard().dueCards);
}
