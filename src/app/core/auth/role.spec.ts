import { homeAfterSignIn, mockRoleFor } from './role';

describe('homeAfterSignIn', () => {
  it('follows a returnUrl inside the role area', () => {
    expect(homeAfterSignIn('student', '/student/analytics')).toBe('/student/analytics');
    expect(homeAfterSignIn('student', '/student')).toBe('/student');
  });

  it('ignores foreign, look-alike or external URLs', () => {
    expect(homeAfterSignIn('student', '/admin/users')).toBe('/student');
    expect(homeAfterSignIn('student', '/students-evil')).toBe('/student');
    expect(homeAfterSignIn('student', 'https://evil.example')).toBe('/student');
    expect(homeAfterSignIn('teacher', null)).toBe('/teacher');
  });
});

describe('mockRoleFor', () => {
  it('reads the role from the email name, defaulting to student', () => {
    expect(mockRoleFor(' Admin@latriva.app')).toBe('admin');
    expect(mockRoleFor('layla@example.com')).toBe('student');
  });
});
