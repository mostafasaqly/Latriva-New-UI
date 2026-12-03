import { inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PerformanceStatus } from '@core/data/monitoring.models';
import { Tone } from '@shared/utils/tone';

/** Roles that monitor students. Both use the same pages; only some texts differ. */
export type MonitorRole = 'teacher' | 'parent';

/** Status filter values, "all" first (Stitch order). */
export const STATUS_FILTERS = ['all', 'needsAttention', 'onTrack', 'excelling'] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export const STATUS_TONE: Readonly<Record<PerformanceStatus, Tone>> = {
  needsAttention: 'warning',
  onTrack: 'primary',
  excelling: 'success',
};

/** Quiz score chip colour: 80+ green, 60–79 brand, below 60 amber. */
export function scoreTone(score: number): Tone {
  return score >= 80 ? 'success' : score >= 60 ? 'primary' : 'warning';
}

/** Split minutes for the `duration` text ("3h 34m"). */
export function hm(minutes: number): { h: number; m: number } {
  return { h: Math.floor(minutes / 60), m: minutes % 60 };
}

/** Sidebar page that lists the role's students; details live below it (`students/:id`). */
export const STUDENTS_PATH: Readonly<Record<MonitorRole, string>> = {
  teacher: 'students',
  parent: 'children',
};

/** Whose area the page is in, from the route (`roleRoutes` puts it in `data.role`). */
export function injectMonitorRole(): MonitorRole {
  return inject(ActivatedRoute).snapshot.data['role'] === 'parent' ? 'parent' : 'teacher';
}
