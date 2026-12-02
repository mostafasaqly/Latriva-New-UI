import { StudentDashboard } from '../student.models';

/** Demo data matching the Stitch screens. Dates are relative to "now" so the page always looks live. */
export function studentDashboardMock(now = new Date()): StudentDashboard {
  const daysAgo = (n: number) =>
    isoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString();
  const minutes = [40, 25, 60, 75, 50, 85, 55];

  return {
    streakDays: 12,
    quizzesCompleted: 48,
    quizzesThisWeek: 5,
    averageScore: 82,
    averageScoreDelta: 4,
    dueCards: 12,
    dailyGoalMinutes: 60,
    week: minutes.map((value, i) => ({ date: daysAgo(minutes.length - 1 - i), minutes: value })),
    weakTopics: [
      { id: 'cell-division', name: 'Cell Division', subject: 'Biology', chapter: 3, score: 48 },
      {
        id: 'quadratic-equations',
        name: 'Quadratic Equations',
        subject: 'Math',
        chapter: 6,
        score: 55,
      },
      { id: 'chemical-bonds', name: 'Chemical Bonds', subject: 'Chemistry', chapter: 2, score: 61 },
    ],
    activity: [
      { id: 'a1', kind: 'quiz', at: hoursAgo(2), subject: 'Biology', score: 90 },
      { id: 'a2', kind: 'chat', at: hoursAgo(24), subject: 'Physics.pdf', count: 6 },
      { id: 'a3', kind: 'flashcards', at: hoursAgo(26), count: 20 },
      { id: 'a4', kind: 'lastNightReview', at: hoursAgo(48) },
    ],
  };
}

function isoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
