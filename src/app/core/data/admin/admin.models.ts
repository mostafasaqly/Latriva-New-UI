import { Role } from '@core/auth/role';
import { Tone } from '@shared/utils/tone';

/* ---------- plans ---------- */
export type PlanId = 'free' | 'basic' | 'plus' | 'premium';
export const PLAN_IDS: readonly PlanId[] = ['free', 'basic', 'plus', 'premium'];
export type PaidPlanId = Exclude<PlanId, 'free'>;
export const PAID_PLAN_IDS: readonly PaidPlanId[] = ['basic', 'plus', 'premium'];

/** Chip colour of each plan, shared by every admin table. */
export const PLAN_TONE: Readonly<Record<PlanId, Tone>> = {
  free: 'neutral',
  basic: 'info',
  plus: 'primary',
  premium: 'warning',
};

/** Editable limits of a paid plan; `null` means unlimited. */
export interface PlanSettings {
  readonly id: PaidPlanId;
  readonly price: number;
  readonly quizzes: number | null;
  readonly chat: number | null;
  readonly books: number | null;
  readonly subscribers: number;
}

/* ---------- users ---------- */
export type UserStatus = 'active' | 'inactive' | 'pending';
export const USER_STATUSES: readonly UserStatus[] = ['active', 'inactive', 'pending'];

export const USER_STATUS_TONE: Readonly<Record<UserStatus, Tone>> = {
  active: 'success',
  inactive: 'neutral',
  pending: 'warning',
};

export interface AdminUser {
  readonly id: string;
  /** Shown as "#1003". */
  readonly number: number;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly role: Role;
  readonly plan: PlanId;
  readonly status: UserStatus;
  /** ISO dates. */
  readonly joinedAt: string;
  readonly lastActiveAt: string;
  /** Next renewal of a paid plan (ISO date), none for free plans. */
  readonly renewsAt?: string;
  readonly country: string;
  /** Students only. */
  readonly quizzes?: number;
  readonly accuracy?: number;
  /** Teachers and parents: students they follow. */
  readonly linked?: number;
}

export interface UserDraft {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly role: Role;
  readonly plan: PlanId;
  readonly status: UserStatus;
}

/* ---------- books and courses ---------- */
export type FileStatus = 'ready' | 'processing' | 'none';
export const FILE_STATUSES: readonly FileStatus[] = ['ready', 'processing', 'none'];
export const FILE_STATUS_TONE: Readonly<Record<FileStatus, Tone>> = {
  ready: 'success',
  processing: 'warning',
  none: 'danger',
};

export interface Book {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  /** PDF name, empty when no file was uploaded. */
  readonly file: string;
  readonly fileStatus: FileStatus;
  readonly courseId: string;
  /** 0 = free. */
  readonly price: number;
  readonly chapters: readonly string[];
}

export type BookDraft = Omit<Book, 'id'>;

export type CourseStatus = 'published' | 'draft';
export const COURSE_STATUSES: readonly CourseStatus[] = ['published', 'draft'];

export const SUBJECTS = [
  'science',
  'mathematics',
  'biology',
  'chemistry',
  'physics',
] as const;
export type Subject = (typeof SUBJECTS)[number];
export const GRADES: readonly number[] = [7, 8, 9, 10, 11, 12];

export const SUBJECT_TONE: Readonly<Record<Subject, Tone>> = {
  science: 'success',
  mathematics: 'primary',
  biology: 'success',
  chemistry: 'warning',
  physics: 'warning',
};

export interface Course {
  readonly id: string;
  readonly name: string;
  readonly subject: Subject;
  readonly grade: number;
  readonly description: string;
  readonly status: CourseStatus;
  readonly students: number;
  readonly teachers: number;
}

export type CourseDraft = Pick<Course, 'name' | 'subject' | 'grade' | 'description'> & {
  readonly bookIds: readonly string[];
};

/* ---------- subscribers and payments ---------- */
export type Billing = 'monthly' | 'yearly';
export type SubscriberStatus = 'active' | 'pastDue' | 'cancelled';
export const SUBSCRIBER_STATUSES: readonly SubscriberStatus[] = ['active', 'pastDue', 'cancelled'];
export const SUBSCRIBER_STATUS_TONE: Readonly<Record<SubscriberStatus, Tone>> = {
  active: 'success',
  pastDue: 'warning',
  cancelled: 'neutral',
};

export interface Subscriber {
  readonly id: string;
  readonly name: string;
  readonly role: Role;
  readonly plan: PaidPlanId;
  readonly billing: Billing;
  /** ISO date; none once cancelled. */
  readonly renewsAt?: string;
  readonly amount: number;
  readonly status: SubscriberStatus;
}

export type PaymentMethod = 'card' | 'wallet' | 'bank';
export const PAYMENT_METHODS: readonly PaymentMethod[] = ['card', 'wallet', 'bank'];
export type PaymentStatus = 'paid' | 'failed' | 'pending' | 'refunded';
export const PAYMENT_STATUSES: readonly PaymentStatus[] = ['paid', 'failed', 'pending', 'refunded'];
export const PAYMENT_STATUS_TONE: Readonly<Record<PaymentStatus, Tone>> = {
  paid: 'success',
  failed: 'danger',
  pending: 'warning',
  refunded: 'neutral',
};

export interface Payment {
  /** "PAY-10482". */
  readonly id: string;
  readonly user: string;
  readonly plan: PaidPlanId;
  readonly method: PaymentMethod;
  /** Last digits of the card or wallet, or the bank transfer reference. */
  readonly reference: string;
  readonly at: string;
  readonly amount: number;
  readonly status: PaymentStatus;
}

/* ---------- link requests ---------- */
export type AdminRequestKind = 'parent' | 'teacher';
export type AdminRequestStatus = 'pending' | 'approved' | 'rejected';
export const ADMIN_REQUEST_STATUSES: readonly AdminRequestStatus[] = [
  'pending',
  'approved',
  'rejected',
];
export type VerificationCheck = 'email' | 'consent' | 'records';
export const VERIFICATION_CHECKS: readonly VerificationCheck[] = ['email', 'consent', 'records'];
export type AdminRejectReason = 'notEnrolled' | 'noConsent' | 'notFound' | 'other';
export const ADMIN_REJECT_REASONS: readonly AdminRejectReason[] = [
  'noConsent',
  'notEnrolled',
  'notFound',
  'other',
];

export interface AdminLinkRequest {
  readonly id: string;
  readonly kind: AdminRequestKind;
  readonly requester: { readonly name: string; readonly email: string };
  readonly student: { readonly name: string; readonly grade: number };
  /** Parent links: relationship key (monitoring `requests.relationships`), e.g. "mother". */
  readonly relationship?: string;
  /** Teacher links: "Grade 10 · Science A · Al Noor School". */
  readonly classLabel?: string;
  readonly message: string;
  readonly at: string;
  readonly status: AdminRequestStatus;
  readonly checks: Readonly<Record<VerificationCheck, boolean>>;
  readonly reason?: AdminRejectReason;
}

/* ---------- platform settings ---------- */
export type AdminToggleKey = 'publicSignup' | 'approveTeachers' | 'approveLinks' | 'emailRequests' | 'twoFactor';
export const ADMIN_TOGGLE_KEYS: readonly AdminToggleKey[] = [
  'publicSignup',
  'approveTeachers',
  'approveLinks',
  'emailRequests',
  'twoFactor',
];

export interface PlatformSettings {
  readonly name: string;
  readonly supportEmail: string;
  readonly url: string;
  readonly toggles: Readonly<Record<AdminToggleKey, boolean>>;
  readonly currency: 'usd' | 'egp' | 'eur';
  readonly trialDays: 0 | 7 | 14 | 30;
  readonly defaultLanguage: 'en' | 'ar';
  readonly sessionMinutes: 30 | 60 | 240 | 480;
}
