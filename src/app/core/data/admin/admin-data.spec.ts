import { TestBed } from '@angular/core/testing';
import { AdminBillingService, processingFee } from './admin-billing.service';
import { AdminCatalogService } from './admin-catalog.service';
import { AdminRequestsService } from './admin-requests.service';
import { AdminSettingsService } from './admin-settings.service';
import { AdminUsersService } from './admin-users.service';

// The admin mock data lives in localStorage: every test starts from the Stitch seed.
beforeEach(() => {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('latriva.admin.')) localStorage.removeItem(key);
  }
});

describe('AdminUsersService', () => {
  it('counts users by role and pending accounts', () => {
    const users = TestBed.inject(AdminUsersService);
    const counts = users.counts();
    expect(counts.student + counts.teacher + counts.parent + counts.admin).toBe(users.users().length);
    expect(users.pending()).toBe(users.users().filter((u) => u.status === 'pending').length);
  });

  it('adds a user with the next number and checks emails case-insensitively', () => {
    const users = TestBed.inject(AdminUsersService);
    const id = users.add({
      name: ' Nour Adel ',
      email: 'Nour@Example.com',
      phone: '',
      role: 'student',
      plan: 'basic',
      status: 'active',
    });
    const user = users.user(id);
    expect(user?.name).toBe('Nour Adel');
    expect(user?.renewsAt).toBeDefined();
    expect(users.emailTaken('nour@example.com')).toBe(true);
    expect(users.emailTaken('nour@example.com', id)).toBe(false);
    expect(users.recent()[0].id).toBe(id);
  });

  it('drops the renewal date when a user moves to the free plan', () => {
    const users = TestBed.inject(AdminUsersService);
    const paid = users.users().find((u) => u.plan !== 'free')!;
    users.update(paid.id, { ...paid, plan: 'free' });
    expect(users.user(paid.id)?.renewsAt).toBeUndefined();
  });
});

describe('AdminCatalogService', () => {
  it('moves ticked books into a course and releases unticked ones', () => {
    const catalog = TestBed.inject(AdminCatalogService);
    const course = catalog.courses()[0];
    const [keep, ...rest] = catalog.books().filter((b) => b.courseId === course.id);
    const outsider = catalog.books().find((b) => b.courseId !== course.id)!;

    catalog.saveCourse(course.id, { ...course, bookIds: [keep.id, outsider.id] });

    expect(catalog.book(outsider.id)?.courseId).toBe(course.id);
    for (const b of rest) expect(catalog.book(b.id)?.courseId).toBe('');
    expect(catalog.booksByCourse().get(course.id)?.length).toBe(2);
  });

  it('creates new courses as drafts and keeps books when a course is deleted', () => {
    const catalog = TestBed.inject(AdminCatalogService);
    const book = catalog.books()[0];
    const id = catalog.saveCourse(null, {
      name: 'Physics · Grade 12',
      subject: 'physics',
      grade: 12,
      description: '',
      bookIds: [book.id],
    });
    expect(catalog.course(id)?.status).toBe('draft');
    catalog.deleteCourse(id);
    expect(catalog.course(id)).toBeUndefined();
    expect(catalog.book(book.id)?.courseId).toBe('');
  });
});

describe('AdminBillingService', () => {
  it('derives MRR and paying subscribers from the plans', () => {
    const billing = TestBed.inject(AdminBillingService);
    expect(billing.mrr()).toBe(63020); // 3100 × 5 + 2400 × 12 + 780 × 24
    expect(billing.paying()).toBe(6280);
    expect(billing.revenue().at(-1)?.value).toBe(63020);
  });

  it('saves prices and the recommended plan', () => {
    const billing = TestBed.inject(AdminBillingService);
    billing.savePlans(
      billing.plans().map((p) => (p.id === 'basic' ? { ...p, price: 6 } : p)),
      'premium',
    );
    expect(billing.mrr()).toBe(63020 + 3100);
    expect(billing.recommended()).toBe('premium');
  });

  it('refunds paid payments only', () => {
    const billing = TestBed.inject(AdminBillingService);
    const failed = billing.payments().find((p) => p.status === 'failed')!;
    const paid = billing.payments().find((p) => p.status === 'paid')!;
    billing.refund(failed.id);
    billing.refund(paid.id);
    expect(billing.payment(failed.id)?.status).toBe('failed');
    expect(billing.payment(paid.id)?.status).toBe('refunded');
  });

  it('clears the renewal on cancel and sets one on reactivation', () => {
    const billing = TestBed.inject(AdminBillingService);
    const sub = billing.subscribers()[0];
    billing.setSubscriberStatus(sub.id, 'cancelled');
    expect(billing.subscribers()[0].renewsAt).toBeUndefined();
    billing.setSubscriberStatus(sub.id, 'active');
    expect(billing.subscribers()[0].renewsAt).toBeDefined();
  });

  it('charges 2.9% + $0.30 per payment', () => {
    expect(processingFee(12)).toBe(0.65);
  });
});

describe('AdminRequestsService', () => {
  it('approves every fully verified pending request at once', () => {
    const requests = TestBed.inject(AdminRequestsService);
    const pending = requests.counts().pending;
    const verified = requests.verified().length;
    expect(requests.approveVerified()).toBe(verified);
    expect(requests.counts().pending).toBe(pending - verified);
    expect(requests.verified().length).toBe(0);
  });

  it('keeps the reason of a rejection', () => {
    const requests = TestBed.inject(AdminRequestsService);
    const request = requests.requests().find((r) => r.status === 'pending')!;
    requests.reject(request.id, 'noConsent');
    const after = requests.requests().find((r) => r.id === request.id)!;
    expect(after.status).toBe('rejected');
    expect(after.reason).toBe('noConsent');
  });
});

describe('AdminSettingsService', () => {
  it('saves fields and switches without touching the rest', () => {
    const settings = TestBed.inject(AdminSettingsService);
    settings.setToggle('twoFactor', true);
    settings.save({ trialDays: 14 });
    const s = settings.settings();
    expect(s.toggles.twoFactor).toBe(true);
    expect(s.toggles.publicSignup).toBe(true);
    expect(s.trialDays).toBe(14);
    expect(s.name).toBe('Latriva');
  });
});
