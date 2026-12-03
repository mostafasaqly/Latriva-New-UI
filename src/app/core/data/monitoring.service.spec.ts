import { TestBed } from '@angular/core/testing';
import { AuthService } from '@core/auth/auth.service';
import { Role } from '@core/auth/role';
import { MonitoringService, statusOf } from './monitoring.service';

function serviceFor(role: Role): MonitoringService {
  TestBed.inject(AuthService).signIn({ id: 'u1', name: 'Test', email: 'a@b.c', role });
  return TestBed.inject(MonitoringService);
}

describe('MonitoringService', () => {
  afterEach(() => localStorage.clear());

  it('bands students by accuracy', () => {
    expect(statusOf(54)).toBe('needsAttention');
    expect(statusOf(60)).toBe('onTrack');
    expect(statusOf(84)).toBe('onTrack');
    expect(statusOf(85)).toBe('excelling');
  });

  it('gives the teacher the whole class, with the Stitch totals', () => {
    const service = serviceFor('teacher');
    expect(service.students().length).toBe(8);
    expect(service.totals()).toEqual({
      students: 8,
      averageAccuracy: 74,
      averageMinutes: 214, // 3h 34m
      needAttention: 2,
    });
    const ahmed = service.student('ahmed-fawzy');
    expect(ahmed?.weekMinutes).toBe(50);
    expect(ahmed?.quizAverage).toBe(54);
    expect(ahmed?.status).toBe('needsAttention');
  });

  it('gives the parent only their children', () => {
    const service = serviceFor('parent');
    expect(service.students().map((s) => s.id)).toEqual([
      'omar-hassan',
      'layla-hassan',
      'yusuf-hassan',
    ]);
    expect(service.totals().averageMinutes).toBe(202); // 3h 22m
    expect(service.student('ahmed-fawzy')).toBeUndefined();
  });

  it('lists quizzes newest first and weak chapters lowest first', () => {
    const service = serviceFor('teacher');
    const quizzes = service.quizzes();
    expect(quizzes[0].student.name).toBe('Layla Hassan');
    expect(quizzes.map((q) => q.at)).toEqual([...quizzes.map((q) => q.at)].sort().reverse());
    expect(service.weakChapters()[0].title).toBe('Algebra Basics');
  });

  it('adds up the week of every student', () => {
    const service = serviceFor('teacher');
    const total = service.week().reduce((sum, day) => sum + day.minutes, 0);
    expect(service.week().length).toBe(7);
    expect(total).toBe(service.students().reduce((sum, s) => sum + s.weekMinutes, 0));
  });
});
