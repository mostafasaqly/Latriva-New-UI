import { TestBed } from '@angular/core/testing';
import { CanMatchFn, Route, Router, UrlSegment, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';
import { guestGuard, roleGuard } from './guards';
import { Role } from './role';

describe('auth guards', () => {
  let auth: AuthService;
  let router: Router;

  const snapshot = {} as Parameters<CanMatchFn>[2];
  const segments = (path: string) => path.split('/').map((p) => new UrlSegment(p, {}));
  const run = (guard: ReturnType<typeof roleGuard>, path = 'student/dashboard') =>
    TestBed.runInInjectionContext(() => guard({} as Route, segments(path), snapshot));
  const signInAs = (role: Role) =>
    auth.signIn({ id: '1', name: 'Test', email: 't@example.com', role });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  describe('roleGuard', () => {
    it('sends signed-out users to /login and keeps where they were going', () => {
      const result = run(roleGuard('student')) as UrlTree;
      expect(router.serializeUrl(result)).toBe('/login?returnUrl=%2Fstudent%2Fdashboard');
    });

    it('lets the allowed role in', () => {
      signInAs('student');
      expect(run(roleGuard('student'))).toBe(true);
    });

    it('sends another role to its own home instead of this area', () => {
      signInAs('parent');
      const result = run(roleGuard('admin'), 'admin/users') as UrlTree;
      expect(router.serializeUrl(result)).toBe('/parent');
    });

    it('accepts any of several roles', () => {
      signInAs('teacher');
      expect(run(roleGuard('teacher', 'admin'))).toBe(true);
    });
  });

  describe('guestGuard', () => {
    it('lets signed-out users see the login page', () => {
      expect(TestBed.runInInjectionContext(() => guestGuard({} as Route, [], snapshot))).toBe(true);
    });

    it('sends signed-in users to their home', () => {
      signInAs('admin');
      const result = TestBed.runInInjectionContext(() =>
        guestGuard({} as Route, [], snapshot),
      ) as UrlTree;
      expect(router.serializeUrl(result)).toBe('/admin');
    });
  });

  describe('AuthService', () => {
    it('restores a valid session and ignores a tampered one', () => {
      signInAs('teacher');
      expect(JSON.parse(localStorage.getItem('latriva.session')!).role).toBe('teacher');

      localStorage.setItem('latriva.session', JSON.stringify({ id: '1', role: 'superuser' }));
      TestBed.resetTestingModule();
      expect(TestBed.inject(AuthService).user()).toBeNull();
    });

    it('signs out', () => {
      signInAs('student');
      auth.signOut();
      expect(auth.isAuthenticated()).toBe(false);
      expect(localStorage.getItem('latriva.session')).toBeNull();
    });
  });
});
