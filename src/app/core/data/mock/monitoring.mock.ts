import { Role } from '@core/auth/role';
import { MonitoredStudent } from '../monitoring.models';

interface QuizSeed {
  readonly subject: string;
  readonly hoursAgo: number;
  readonly score: number;
}

interface StudentSeed extends Omit<MonitoredStudent, 'week' | 'quizzes'> {
  /** Minutes per day, oldest first (7 values). */
  readonly minutes: readonly number[];
  readonly quizzes: readonly QuizSeed[];
}

/**
 * Students of the Stitch monitoring screens. Week totals, quiz averages and the order of the
 * recent quizzes add up to the figures drawn there (e.g. 74% average accuracy, 3h 34m average
 * study time for the teacher; 3h 22m for the parent).
 */
const STUDENTS: readonly StudentSeed[] = [
  {
    id: 'omar-hassan',
    name: 'Omar Hassan',
    grade: 10,
    tone: 'primary',
    accuracy: 88,
    accuracyDelta: 4,
    streakDays: 12,
    minutes: [45, 50, 40, 35, 55, 40, 40],
    quizzes: [
      { subject: 'Biology', hoursAgo: 26, score: 92 },
      { subject: 'Mathematics', hoursAgo: 72, score: 85 },
      { subject: 'Physics', hoursAgo: 120, score: 87 },
    ],
    weakChapters: [{ id: 'optics', title: 'Optics', subject: 'Physics', accuracy: 78 }],
  },
  {
    id: 'layla-hassan',
    name: 'Layla Hassan',
    grade: 8,
    tone: 'warning',
    accuracy: 76,
    accuracyDelta: 2,
    streakDays: 5,
    minutes: [30, 35, 30, 25, 30, 30, 30],
    quizzes: [
      { subject: 'Mathematics', hoursAgo: 3, score: 78 },
      { subject: 'Biology', hoursAgo: 50, score: 72 },
      { subject: 'Chemistry', hoursAgo: 98, score: 81 },
    ],
    weakChapters: [{ id: 'fractions', title: 'Fractions', subject: 'Mathematics', accuracy: 62 }],
  },
  {
    id: 'yusuf-hassan',
    name: 'Yusuf Hassan',
    grade: 9,
    tone: 'success',
    accuracy: 58,
    accuracyDelta: -5,
    streakDays: 2,
    minutes: [10, 0, 25, 15, 0, 30, 10],
    quizzes: [
      { subject: 'Mathematics', hoursAgo: 28, score: 52 },
      { subject: 'Physics', hoursAgo: 74, score: 60 },
      { subject: 'Biology', hoursAgo: 146, score: 62 },
    ],
    weakChapters: [
      { id: 'quadratic-equations', title: 'Quadratic Equations', subject: 'Mathematics', accuracy: 48 },
      { id: 'newtons-laws', title: "Newton's Laws", subject: 'Physics', accuracy: 55 },
      { id: 'photosynthesis', title: 'Photosynthesis', subject: 'Biology', accuracy: 59 },
    ],
  },
  {
    id: 'mariam-ali',
    name: 'Mariam Ali',
    grade: 10,
    tone: 'neutral',
    accuracy: 92,
    accuracyDelta: 2,
    streakDays: 21,
    minutes: [55, 50, 60, 55, 50, 55, 50],
    quizzes: [
      { subject: 'Chemistry', hoursAgo: 5, score: 95 },
      { subject: 'Biology', hoursAgo: 52, score: 90 },
      { subject: 'Mathematics', hoursAgo: 100, score: 94 },
    ],
    weakChapters: [],
  },
  {
    id: 'karim-nabil',
    name: 'Karim Nabil',
    grade: 9,
    tone: 'primary',
    accuracy: 69,
    accuracyDelta: 3,
    streakDays: 4,
    minutes: [25, 30, 30, 25, 25, 30, 20],
    quizzes: [
      { subject: 'Physics', hoursAgo: 30, score: 70 },
      { subject: 'Mathematics', hoursAgo: 76, score: 66 },
      { subject: 'Chemistry', hoursAgo: 124, score: 71 },
    ],
    weakChapters: [
      { id: 'electric-circuits', title: 'Electric Circuits', subject: 'Physics', accuracy: 63 },
    ],
  },
  {
    id: 'sara-mahmoud',
    name: 'Sara Mahmoud',
    grade: 9,
    tone: 'warning',
    accuracy: 81,
    accuracyDelta: -4,
    streakDays: 8,
    minutes: [40, 40, 35, 40, 35, 40, 30],
    quizzes: [
      { subject: 'Biology', hoursAgo: 6, score: 84 },
      { subject: 'Physics', hoursAgo: 78, score: 78 },
      { subject: 'Mathematics', hoursAgo: 122, score: 81 },
    ],
    weakChapters: [{ id: 'genetics', title: 'Genetics', subject: 'Biology', accuracy: 70 }],
  },
  {
    id: 'ahmed-fawzy',
    name: 'Ahmed Fawzy',
    grade: 8,
    tone: 'success',
    accuracy: 54,
    accuracyDelta: -5,
    streakDays: 1,
    minutes: [0, 15, 10, 0, 20, 5, 0],
    quizzes: [
      { subject: 'Mathematics', hoursAgo: 48, score: 48 },
      { subject: 'Physics', hoursAgo: 96, score: 55 },
      { subject: 'Biology', hoursAgo: 150, score: 58 },
    ],
    weakChapters: [
      { id: 'algebra-basics', title: 'Algebra Basics', subject: 'Mathematics', accuracy: 42 },
      { id: 'motion', title: 'Motion', subject: 'Physics', accuracy: 50 },
      { id: 'cells', title: 'Cells', subject: 'Biology', accuracy: 56 },
    ],
  },
  {
    id: 'nour-samir',
    name: 'Nour Samir',
    grade: 10,
    tone: 'neutral',
    accuracy: 73,
    accuracyDelta: 3,
    streakDays: 6,
    minutes: [35, 35, 35, 40, 30, 35, 30],
    quizzes: [
      { subject: 'Chemistry', hoursAgo: 54, score: 74 },
      { subject: 'Mathematics', hoursAgo: 102, score: 71 },
      { subject: 'Biology', hoursAgo: 150, score: 74 },
    ],
    weakChapters: [
      { id: 'chemical-bonds', title: 'Chemical Bonds', subject: 'Chemistry', accuracy: 66 },
    ],
  },
];

/** Who each role is linked to: the teacher sees the whole class, the parent their children. */
const LINKED: Readonly<Partial<Record<Role, readonly string[]>>> = {
  teacher: STUDENTS.map((s) => s.id),
  parent: ['omar-hassan', 'layla-hassan', 'yusuf-hassan'],
};

/** Students linked to `role`, with dates relative to `now` so the pages always look live. */
export function monitoringMock(role: Role, now = new Date()): MonitoredStudent[] {
  const ids = LINKED[role] ?? [];
  return STUDENTS.filter((s) => ids.includes(s.id)).map(({ minutes, quizzes, ...student }) => ({
    ...student,
    week: minutes.map((value, i) => ({ date: daysAgo(now, minutes.length - 1 - i), minutes: value })),
    quizzes: quizzes.map((quiz, i) => ({
      id: `${student.id}-q${i + 1}`,
      subject: quiz.subject,
      at: new Date(now.getTime() - quiz.hoursAgo * 3600_000).toISOString(),
      score: quiz.score,
    })),
  }));
}

function daysAgo(now: Date, n: number): string {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
