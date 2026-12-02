import { TestBed } from '@angular/core/testing';
import { AnalyticsService } from './analytics.service';
import { smoothPath } from '@shared/utils/smooth-path';

describe('AnalyticsService', () => {
  it('sums the study week drawn in Stitch', () => {
    const stats = TestBed.inject(AnalyticsService).weekStats();
    expect(stats.total).toBe(390); // 6h 30m
    expect(stats.best.minutes).toBe(85);
    expect(stats.goalMet).toBe(3);
    expect(stats.days).toBe(7);
  });

  it('plans about 1h 50m over seven days, each chapter known', () => {
    const service = TestBed.inject(AnalyticsService);
    const plan = service.data().plan;
    expect(plan.length).toBe(7);
    expect(plan.reduce((sum, s) => sum + s.minutes, 0)).toBe(110);
    for (const s of plan) {
      if (s.chapterId) expect(service.chapter(s.chapterId)).toBeDefined();
    }
  });

  it('keeps weekly accuracy oldest first, ending at the latest KPI', () => {
    const data = TestBed.inject(AnalyticsService).data();
    const weeks = data.accuracy.map((w) => w.week);
    expect(weeks).toEqual([...weeks].sort());
    expect(data.accuracy.at(-1)?.accuracy).toBe(data.kpis.find((k) => k.key === 'accuracy')?.value);
  });
});

describe('smoothPath', () => {
  it('starts at the first point and ends at the last', () => {
    const d = smoothPath([
      [0, 10],
      [5, 4],
      [10, 0],
    ]);
    expect(d.startsWith('M 0 10')).toBe(true);
    expect(d.endsWith('10 0')).toBe(true);
  });
});
