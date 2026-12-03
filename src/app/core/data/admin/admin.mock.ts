import {
  AdminLinkRequest,
  AdminUser,
  Book,
  Course,
  Payment,
  PlanSettings,
  PlatformSettings,
  Subscriber,
} from './admin.models';
import { daysAgo } from './stored';

/*
 * Admin demo data, taken from the Stitch admin screens. Dates are relative to `now` so
 * "Today", "Yesterday" and renewals stay meaningful whenever the demo is opened.
 */

/** Platform-wide figures for the overview (Stitch "Admin Overview"); not every account is listed. */
export const PLATFORM_STATS = {
  activeUsers: { value: 12480, trend: 8.2 },
  students: { value: 9640, trend: 9.1 },
  teachers: { value: 860, trend: 4.3 },
  parents: { value: 1980, trend: 6.7 },
  freeUsers: 6200,
  /** Monthly recurring revenue of the 11 months before the current one, oldest first. */
  revenueHistory: [33000, 35000, 37000, 39000, 41000, 44000, 47000, 49000, 52000, 56000, 59000],
  churnRate: 2.4,
  churnChange: -0.3,
  mrrChange: 6.1,
  payingChange: 4.8,
  onTrial: 214,
} as const;

export const PLANS_SEED: readonly PlanSettings[] = [
  { id: 'basic', price: 5, quizzes: 30, chat: 100, books: 3, subscribers: 3100 },
  { id: 'plus', price: 12, quizzes: 150, chat: 500, books: 10, subscribers: 2400 },
  { id: 'premium', price: 24, quizzes: null, chat: null, books: null, subscribers: 780 },
];
export const RECOMMENDED_SEED = 'plus';

const future = (days: number, now: Date) => daysAgo(-days, now);

export function usersSeed(now: Date): AdminUser[] {
  const user = (
    n: number,
    name: string,
    email: string,
    role: AdminUser['role'],
    plan: AdminUser['plan'],
    status: AdminUser['status'],
    joined: number,
    active: number,
    extra: Partial<AdminUser> = {},
  ): AdminUser => ({
    id: `u-${1000 + n}`,
    number: 1000 + n,
    name,
    email,
    phone: `+20 100 111 ${String(2200 + n)}`,
    role,
    plan,
    status,
    joinedAt: daysAgo(joined, now),
    lastActiveAt: daysAgo(active, now),
    ...(plan !== 'free' ? { renewsAt: future(30 - (joined % 30), now) } : {}),
    country: 'Egypt',
    ...extra,
  });
  return [
    user(1, 'Omar Hassan', 'omar.hassan@mail.com', 'student', 'plus', 'active', 92, 0.1, { quizzes: 24, accuracy: 88 }),
    user(2, 'Layla Hassan', 'layla.hassan@mail.com', 'student', 'basic', 'active', 80, 0.15, { quizzes: 18, accuracy: 76 }),
    user(3, 'Yusuf Hassan', 'yusuf.hassan@mail.com', 'student', 'free', 'active', 61, 1, { quizzes: 12, accuracy: 58 }),
    user(4, 'Mariam Ali', 'mariam.ali@mail.com', 'student', 'premium', 'active', 165, 0.2, { quizzes: 31, accuracy: 92 }),
    user(5, 'Ahmed Fawzy', 'ahmed.fawzy@mail.com', 'student', 'free', 'inactive', 114, 21, { quizzes: 9, accuracy: 54 }),
    user(6, 'Adam Khaled', 'adam.k@mail.com', 'student', 'basic', 'pending', 0.3, 0.25, { quizzes: 0, accuracy: 0 }),
    user(7, 'Ziad Ramy', 'ziad.r@mail.com', 'student', 'free', 'active', 1.2, 0.5, { quizzes: 2, accuracy: 70 }),
    user(8, 'Dina Farouk', 'dina.f@school.edu', 'teacher', 'premium', 'pending', 1, 1, { linked: 0 }),
    user(9, 'Tarek Adel', 'tarek.adel@school.edu', 'teacher', 'plus', 'pending', 3, 2, { linked: 0 }),
    user(10, 'Sara Mansour', 'sara.mansour@school.edu', 'teacher', 'premium', 'active', 140, 0.1, { linked: 28 }),
    user(11, 'Karim Mostafa', 'karim.m@school.edu', 'teacher', 'basic', 'active', 200, 3, { linked: 14 }),
    user(12, 'Hala Hassan', 'hala@example.com', 'parent', 'plus', 'active', 60, 0.3, { linked: 3 }),
    user(13, 'Hala Mostafa', 'hala.m@mail.com', 'parent', 'plus', 'active', 0.1, 0.1, { linked: 1 }),
    user(14, 'Rana Said', 'rana.said@mail.com', 'parent', 'free', 'active', 2, 1, { linked: 0 }),
    user(15, 'Hesham Nabil', 'hesham.n@mail.com', 'parent', 'basic', 'active', 40, 0.4, { linked: 0 }),
    user(16, 'Nadia Kamel', 'nadia@latriva.com', 'admin', 'free', 'active', 400, 0.05),
    user(17, 'Youssef Amin', 'youssef@latriva.com', 'admin', 'free', 'active', 300, 6),
  ];
}

export const COURSES_SEED: readonly Course[] = [
  { id: 'c-sci-10', name: 'Science · Grade 10', subject: 'science', grade: 10, description: 'Core science for Grade 10.', status: 'published', students: 412, teachers: 6 },
  { id: 'c-math-10', name: 'Mathematics · Grade 10', subject: 'mathematics', grade: 10, description: 'Algebra, functions and geometry for Grade 10.', status: 'published', students: 388, teachers: 5 },
  { id: 'c-bio-9', name: 'Biology · Grade 9', subject: 'biology', grade: 9, description: 'Living things and ecosystems for Grade 9.', status: 'published', students: 254, teachers: 3 },
  { id: 'c-math-8', name: 'Mathematics · Grade 8', subject: 'mathematics', grade: 8, description: 'Fractions, ratios and equations for Grade 8.', status: 'published', students: 301, teachers: 4 },
  { id: 'c-phys-10', name: 'Physics · Grade 10', subject: 'physics', grade: 10, description: 'Motion, forces and energy for Grade 10.', status: 'draft', students: 0, teachers: 2 },
  { id: 'c-chem-11', name: 'Chemistry · Grade 11', subject: 'chemistry', grade: 11, description: 'Organic and physical chemistry for Grade 11.', status: 'draft', students: 0, teachers: 0 },
];

export const BOOKS_SEED: readonly Book[] = [
  { id: 'b-bio-10', title: 'Biology Grade 10', description: 'Cells, genetics and the human body for Grade 10.', file: 'biology-g10.pdf', fileStatus: 'ready', courseId: 'c-sci-10', price: 12, chapters: ['Cells and Organization', 'Cell Division', 'Photosynthesis', 'Respiration', 'Genetics'] },
  { id: 'b-chem-10', title: 'Chemistry Grade 10', description: 'Atoms, bonding and reactions for Grade 10.', file: 'chemistry-g10.pdf', fileStatus: 'ready', courseId: 'c-sci-10', price: 12, chapters: ['Atomic Structure', 'The Periodic Table', 'Chemical Bonding', 'Acids and Bases'] },
  { id: 'b-math-10', title: 'Math Grade 10', description: 'Algebra, functions and trigonometry for Grade 10.', file: 'math-g10.pdf', fileStatus: 'ready', courseId: 'c-math-10', price: 15, chapters: ['Algebra Basics', 'Quadratic Equations', 'Functions', 'Trigonometry', 'Geometry', 'Statistics'] },
  { id: 'b-phys-10', title: 'Physics Grade 10', description: 'Motion, forces and energy for Grade 10.', file: 'physics-g10.pdf', fileStatus: 'processing', courseId: 'c-phys-10', price: 14, chapters: ['Motion', 'Forces', 'Energy'] },
  { id: 'b-bio-9', title: 'Biology Grade 9', description: 'Living things, plants and ecosystems for Grade 9.', file: 'biology-g9.pdf', fileStatus: 'ready', courseId: 'c-bio-9', price: 10, chapters: ['Living Things', 'Plants', 'Ecosystems', 'The Human Body'] },
  { id: 'b-math-8', title: 'Math Grade 8', description: 'Fractions, ratios and equations for Grade 8.', file: 'math-g8.pdf', fileStatus: 'ready', courseId: 'c-math-8', price: 0, chapters: ['Fractions', 'Ratios', 'Linear Equations', 'Shapes'] },
  { id: 'b-sci-wb', title: 'Advanced Science Workbook', description: 'Extra practice for Grade 10 science.', file: '', fileStatus: 'none', courseId: 'c-sci-10', price: 9, chapters: ['Lab Skills', 'Practice Problems'] },
  { id: 'b-phys-lab', title: 'Physics Lab Manual', description: 'Experiments for Grade 10 physics.', file: 'physics-lab.pdf', fileStatus: 'processing', courseId: 'c-phys-10', price: 8, chapters: ['Measurements', 'Experiments', 'Lab Reports'] },
];

export function subscribersSeed(now: Date): Subscriber[] {
  const sub = (
    id: string,
    name: string,
    role: Subscriber['role'],
    plan: Subscriber['plan'],
    billing: Subscriber['billing'],
    renews: number | null,
    amount: number,
    status: Subscriber['status'],
  ): Subscriber => ({
    id,
    name,
    role,
    plan,
    billing,
    ...(renews !== null ? { renewsAt: future(renews, now) } : {}),
    amount,
    status,
  });
  return [
    sub('s-1', 'Omar Hassan', 'student', 'plus', 'monthly', 25, 12, 'active'),
    sub('s-2', 'Hala Hassan', 'parent', 'plus', 'yearly', 61, 115, 'active'),
    sub('s-3', 'Mariam Ali', 'student', 'premium', 'monthly', 9, 24, 'active'),
    sub('s-4', 'Sara Mansour', 'teacher', 'premium', 'yearly', 152, 230, 'active'),
    sub('s-5', 'Layla Hassan', 'student', 'basic', 'monthly', 11, 5, 'pastDue'),
    sub('s-6', 'Tarek Adel', 'teacher', 'plus', 'monthly', 16, 12, 'active'),
    sub('s-7', 'Hesham Nabil', 'parent', 'basic', 'monthly', null, 5, 'cancelled'),
    sub('s-8', 'Adam Khaled', 'student', 'basic', 'monthly', 24, 5, 'active'),
  ];
}

export function paymentsSeed(now: Date): Payment[] {
  const pay = (
    n: number,
    user: string,
    plan: Payment['plan'],
    method: Payment['method'],
    reference: string,
    days: number,
    amount: number,
    status: Payment['status'],
  ): Payment => ({ id: `PAY-${n}`, user, plan, method, reference, at: daysAgo(days, now), amount, status });
  return [
    pay(10482, 'Hala Hassan', 'plus', 'card', '4242', 0.1, 12, 'paid'),
    pay(10481, 'Omar Hassan', 'plus', 'wallet', '7781', 0.3, 12, 'paid'),
    pay(10480, 'Mariam Ali', 'premium', 'card', '1881', 1.1, 24, 'paid'),
    pay(10479, 'Layla Hassan', 'basic', 'card', '0005', 1.3, 5, 'failed'),
    pay(10478, 'Sara Mansour', 'premium', 'bank', 'TRX-55120', 2.2, 230.4, 'pending'),
    pay(10477, 'Tarek Adel', 'plus', 'card', '3310', 3.1, 12, 'paid'),
    pay(10476, 'Hesham Nabil', 'basic', 'card', '6604', 4.2, 5, 'refunded'),
    pay(10475, 'Adam Khaled', 'basic', 'wallet', '9012', 5.1, 5, 'paid'),
    pay(10474, 'Rana Said', 'plus', 'card', '2290', 6.2, 12, 'failed'),
  ];
}

export function adminRequestsSeed(now: Date): AdminLinkRequest[] {
  const ok = { email: true, consent: true, records: true };
  return [
    { id: 'ar-1', kind: 'parent', requester: { name: 'Hala Hassan', email: 'hala@example.com' }, student: { name: 'Omar Hassan', grade: 10 }, relationship: 'mother', message: 'I would like to follow my son’s progress.', at: daysAgo(0.125, now), status: 'pending', checks: ok },
    { id: 'ar-2', kind: 'teacher', requester: { name: 'Sara Mansour', email: 'sara.mansour@school.edu' }, student: { name: 'Mariam Ali', grade: 10 }, classLabel: 'Grade 10 · Science A · Al Noor School', message: 'Adding Mariam to my Science A class.', at: daysAgo(0.042, now), status: 'pending', checks: ok },
    { id: 'ar-3', kind: 'parent', requester: { name: 'Rana Said', email: 'rana.said@mail.com' }, student: { name: 'Karim Nabil', grade: 9 }, relationship: 'aunt', message: 'I help Karim with his homework.', at: daysAgo(1, now), status: 'pending', checks: { email: true, consent: false, records: false } },
    { id: 'ar-4', kind: 'teacher', requester: { name: 'Tarek Adel', email: 'tarek.adel@school.edu' }, student: { name: 'Sara Mahmoud', grade: 9 }, classLabel: 'Grade 9 · Biology · Al Noor School', message: 'Sara is in my Biology class.', at: daysAgo(2, now), status: 'pending', checks: { email: true, consent: true, records: false } },
    { id: 'ar-5', kind: 'parent', requester: { name: 'Hesham Nabil', email: 'hesham.n@mail.com' }, student: { name: 'Adam Khaled', grade: 8 }, relationship: 'father', message: 'Please link me to my son’s account.', at: daysAgo(0.001, now), status: 'pending', checks: ok },
    { id: 'ar-6', kind: 'parent', requester: { name: 'Hala Mostafa', email: 'hala.m@mail.com' }, student: { name: 'Ziad Ramy', grade: 7 }, relationship: 'mother', message: 'Ziad just joined Latriva.', at: daysAgo(3, now), status: 'approved', checks: ok },
    { id: 'ar-7', kind: 'teacher', requester: { name: 'Karim Mostafa', email: 'karim.m@school.edu' }, student: { name: 'Layla Hassan', grade: 8 }, classLabel: 'Grade 8 · Math · Cairo STEM School', message: 'Layla moved to my Math class.', at: daysAgo(5, now), status: 'approved', checks: ok },
    { id: 'ar-8', kind: 'teacher', requester: { name: 'Tarek Adel', email: 'tarek.adel@school.edu' }, student: { name: 'Nour Samir', grade: 10 }, classLabel: 'Grade 10 · Math B · Al Noor School', message: 'Nour asked to join Math B.', at: daysAgo(1.5, now), status: 'rejected', checks: { email: true, consent: true, records: false }, reason: 'notEnrolled' },
  ];
}

export const PLATFORM_SETTINGS_SEED: PlatformSettings = {
  name: 'Latriva',
  supportEmail: 'support@latriva.com',
  url: 'https://app.latriva.com',
  toggles: {
    publicSignup: true,
    approveTeachers: true,
    approveLinks: true,
    emailRequests: true,
    twoFactor: false,
  },
  currency: 'usd',
  trialDays: 7,
  defaultLanguage: 'en',
  sessionMinutes: 60,
};
