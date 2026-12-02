import { TestBed } from '@angular/core/testing';
import { priorityOf, WeakChaptersService } from './weak-chapters.service';

describe('WeakChaptersService', () => {
  it('ranks by priority bands', () => {
    expect(priorityOf(48)).toBe('high');
    expect(priorityOf(60)).toBe('medium');
    expect(priorityOf(69)).toBe('medium');
    expect(priorityOf(70)).toBe('low');
  });

  it('joins the stats with their book and chapter, lowest accuracy first', () => {
    const list = TestBed.inject(WeakChaptersService).chapters();
    expect(list.length).toBe(9);
    expect(list[0].chapter.title).toBe('Cell Division');
    expect(list[0].book.title).toBe('Biology Grade 10');
    expect(list.map((c) => c.accuracy)).toEqual(
      [...list.map((c) => c.accuracy)].sort((a, b) => a - b),
    );
    // Totals drawn in Stitch.
    expect(list.reduce((s, c) => s + c.missed, 0)).toBe(90);
    expect(list.filter((c) => c.priority === 'high').length).toBe(3);
  });
});
