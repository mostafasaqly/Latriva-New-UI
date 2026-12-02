import { WeakChapterStats } from '../weak-chapters.models';

type Row = [string, number, number, number, number, number, string[]];

/** The nine chapters drawn in Stitch: id, accuracy, mastery, missed, answered, days ago, topics. */
const ROWS: Row[] = [
  ['biology-10-2', 48, 42, 14, 27, 5, ['Metaphase vs anaphase', 'Meiosis']],
  ['math-10-3', 55, 50, 18, 40, 3, ['Discriminant', 'Completing the square']],
  ['math-10-6', 58, 52, 13, 30, 1, ['Unit circle', 'Identities']],
  ['chemistry-10-2', 61, 58, 11, 28, 4, ['Ionic vs covalent', 'Polarity']],
  ['physics-10-3', 64, 60, 9, 25, 2, ['Kinetic energy', 'Power units']],
  ['biology-10-4', 68, 66, 8, 25, 6, ['Calvin cycle', 'Light reactions']],
  ['biology-10-5', 70, 68, 6, 20, 8, ['Anaerobic respiration', 'ATP yield']],
  ['chemistry-10-5', 72, 70, 6, 22, 9, ['pH scale', 'Neutralization']],
  ['physics-10-2', 74, 72, 5, 20, 7, ['Inertia', 'Action-reaction pairs']],
];

/** Dates are relative to "now" so "Practiced 5 days ago" stays true. */
export function weakChaptersMock(now = new Date()): WeakChapterStats[] {
  return ROWS.map(([chapterId, accuracy, mastery, missed, answered, daysAgo, topics]) => ({
    chapterId,
    accuracy,
    mastery,
    missed,
    answered,
    lastPracticed: new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - daysAgo,
      now.getHours(),
    ).toISOString(),
    topics,
  }));
}
