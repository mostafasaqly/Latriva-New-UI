/** Grading scale shared by the student grading page, parent report card, gradebook and admin policies. */
export type MasteryTier =
  | 'distinction'
  | 'mastered'
  | 'proficient'
  | 'developing'
  | 'competent'
  | 'foundational'
  | 'review';

export interface GradeBand {
  readonly grade: string;
  readonly min: number;
  readonly max: number;
  readonly points: number;
  readonly tier: MasteryTier;
}

export const GRADE_SCALE: readonly GradeBand[] = [
  { grade: 'A+', min: 95, max: 100, points: 4, tier: 'distinction' },
  { grade: 'A', min: 90, max: 94, points: 3.9, tier: 'mastered' },
  { grade: 'A-', min: 85, max: 89, points: 3.7, tier: 'proficient' },
  { grade: 'B+', min: 80, max: 84, points: 3.3, tier: 'developing' },
  { grade: 'B', min: 75, max: 79, points: 3, tier: 'competent' },
  { grade: 'C', min: 60, max: 74, points: 2, tier: 'foundational' },
  { grade: 'F', min: 0, max: 59, points: 0, tier: 'review' },
];

export function bandFor(score: number): GradeBand {
  const s = Math.round(score);
  return GRADE_SCALE.find((b) => s >= b.min) ?? GRADE_SCALE[GRADE_SCALE.length - 1];
}

export const TIER_TONE: Record<MasteryTier, 'success' | 'primary' | 'warning' | 'danger'> = {
  distinction: 'success',
  mastered: 'success',
  proficient: 'primary',
  developing: 'primary',
  competent: 'warning',
  foundational: 'warning',
  review: 'danger',
};
