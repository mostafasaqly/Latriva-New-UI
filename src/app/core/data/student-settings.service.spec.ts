import { TestBed } from '@angular/core/testing';
import { AuthService } from '@core/auth/auth.service';
import { StudentSettingsService } from './student-settings.service';
import { StudentService } from './student.service';

describe('StudentSettingsService', () => {
  beforeEach(() => localStorage.clear());

  it('feeds the daily goal to the dashboard data and stores it', () => {
    const settings = TestBed.inject(StudentSettingsService);
    const student = TestBed.inject(StudentService);
    expect(student.dashboard().dailyGoalMinutes).toBe(60);

    settings.update({ dailyGoal: 30 });
    expect(student.dashboard().dailyGoalMinutes).toBe(30);
    expect(JSON.parse(localStorage.getItem('latriva.settings.student')!).dailyGoal).toBe(30);
  });

  it('toggles one notification without touching the others', () => {
    const settings = TestBed.inject(StudentSettingsService);
    settings.setNotification('updates', true);
    settings.setNotification('dailyReminder', false);
    expect(settings.settings().notifications).toEqual({
      dailyReminder: false,
      weeklyReport: true,
      streak: true,
      updates: true,
    });
  });
});

describe('AuthService.updateProfile', () => {
  beforeEach(() => localStorage.clear());

  it('renames the signed-in user and keeps the session', () => {
    const auth = TestBed.inject(AuthService);
    auth.signIn({ id: 'u1', name: 'Layla', email: 'a@b.co', role: 'student' });
    auth.updateProfile({ name: 'Layla H.', email: 'l@b.co' });
    expect(auth.user()).toEqual({ id: 'u1', name: 'Layla H.', email: 'l@b.co', role: 'student' });
    expect(JSON.parse(localStorage.getItem('latriva.session')!).name).toBe('Layla H.');
  });
});
