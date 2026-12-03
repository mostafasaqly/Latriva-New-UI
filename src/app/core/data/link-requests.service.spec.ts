import { TestBed } from '@angular/core/testing';
import { AuthService } from '@core/auth/auth.service';
import { Role } from '@core/auth/role';
import { CONTACT_PATTERN, LinkRequestsService } from './link-requests.service';

function serviceFor(role: Role): LinkRequestsService {
  TestBed.inject(AuthService).signIn({ id: 'u1', name: 'Test', email: 'a@b.c', role });
  return TestBed.inject(LinkRequestsService);
}

describe('LinkRequestsService', () => {
  afterEach(() => localStorage.clear());

  it('accepts an email or a student ID', () => {
    expect(CONTACT_PATTERN.test('mariam@mail.com')).toBe(true);
    expect(CONTACT_PATTERN.test('ST-10551')).toBe(true);
    expect(CONTACT_PATTERN.test('st-10551')).toBe(true);
    expect(CONTACT_PATTERN.test('Mariam')).toBe(false);
    expect(CONTACT_PATTERN.test('ST-1')).toBe(false);
  });

  it('starts with the Stitch requests of the role, newest first', () => {
    expect(serviceFor('teacher').requests().map((r) => r.name)).toEqual([
      'Mariam Ali',
      'Nour Samir',
      'Sara Mahmoud',
      'Ahmed Fawzy',
    ]);
  });

  it('gives the parent their own requests', () => {
    const requests = serviceFor('parent').requests();
    expect(requests.length).toBe(3);
    expect(requests.find((r) => r.status === 'rejected')?.reason).toBe('noConsent');
  });

  it('sends a pending request, keeps it, and refuses a second one for the same student', () => {
    const service = serviceFor('teacher');
    const request = { name: ' Omar Said ', contact: 'ST-20001', target: 'Grade 9 · Biology' };
    // A second later than the newest mock request (dated "now"), so it sorts first every time.
    expect(service.send(request, new Date(Date.now() + 1000))).toBe('sent');
    const [latest] = service.requests();
    expect([latest.name, latest.contact, latest.status]).toEqual(['Omar Said', 'ST-20001', 'pending']);
    expect(service.send({ ...request, contact: 'st-20001' })).toBe('duplicate');
    expect(JSON.parse(localStorage.getItem('latriva.linkRequests.teacher') ?? '[]').length).toBe(5);
  });

  it('cancels only pending requests', () => {
    const service = serviceFor('teacher');
    const [pending] = service.requests();
    const approved = service.requests().find((r) => r.status === 'approved')!;
    service.cancel(approved.id);
    service.cancel(pending.id);
    expect(service.requests().map((r) => r.id)).not.toContain(pending.id);
    expect(service.requests().map((r) => r.id)).toContain(approved.id);
  });
});

