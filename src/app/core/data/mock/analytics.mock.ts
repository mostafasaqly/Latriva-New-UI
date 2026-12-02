import { StudentAnalytics } from '../analytics.models';

/** Weekly accuracy, oldest first; the last six are the ones drawn in Stitch. */
const ACCURACY = [66, 69, 68, 71, 70, 72, 74, 75, 73, 78, 80, 82];

/** Demo data matching the Stitch screen. Weeks are relative to "now". */
export function analyticsMock(now = new Date()): StudentAnalytics {
  const weekStart = (weeksAgo: number) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    day.setDate(day.getDate() - weeksAgo * 7);
    return isoDate(day);
  };

  return {
    kpis: [
      { key: 'quizzes', value: 48, delta: 5, trend: [30, 33, 36, 39, 43, 48] },
      { key: 'questions', value: 506, delta: 54, trend: [320, 352, 380, 412, 452, 506] },
      { key: 'accuracy', value: 82, delta: 4, trend: [74, 75, 73, 78, 80, 82] },
      { key: 'studyTime', value: 1450, delta: 80, trend: [880, 900, 960, 1180, 1370, 1450] },
    ],
    accuracy: ACCURACY.map((accuracy, i) => ({
      week: weekStart(ACCURACY.length - 1 - i),
      accuracy,
    })),
    accuracyGoal: 80,
    mastery: [
      { bookId: 'biology-10', mastery: 78 },
      { bookId: 'physics-10', mastery: 74 },
      { bookId: 'chemistry-10', mastery: 66 },
      { bookId: 'math-10', mastery: 62 },
    ],
    improvement: { chapterId: 'physics-10-2', points: 12, weeks: 4 },
    averageSessionMinutes: 51,
    focusChapterIds: ['biology-10-2', 'math-10-3', 'chemistry-10-2'],
    plan: [
      { id: 'p1', kind: 'review', title: 'review', count: 12, minutes: 10 },
      { id: 'p2', kind: 'quiz', title: 'quiz', chapterId: 'biology-10-2', count: 10, minutes: 15 },
      { id: 'p3', kind: 'chat', title: 'askAi', chapterId: 'biology-10-2', minutes: 10 },
      { id: 'p4', kind: 'quiz', title: 'quiz', chapterId: 'math-10-3', count: 15, minutes: 20 },
      {
        id: 'p5',
        kind: 'flashcards',
        title: 'flashcards',
        chapterId: 'chemistry-10-2',
        minutes: 10,
      },
      { id: 'p6', kind: 'quiz', title: 'practice', chapterId: 'math-10-6', count: 15, minutes: 20 },
      { id: 'p7', kind: 'quiz', title: 'checkup', count: 20, minutes: 25 },
    ],
  };
}

function isoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
