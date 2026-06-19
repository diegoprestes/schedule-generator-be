import { describe, expect, it } from 'vitest';
import { generateOrderSchedule } from '../../src/modules/orders/schedule-generator.js';

function addDays(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

describe('generateOrderSchedule', () => {
  it('rotates participants on consecutive active days', () => {
    const schedule = generateOrderSchedule({
      startDate: '2025-01-01',
      daysOff: [],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule[0]).toEqual({
      date: '2025-01-01',
      dayOff: false,
      participants: ['A', 'B', 'C', 'D'],
    });
    expect(schedule[1]).toEqual({
      date: '2025-01-02',
      dayOff: false,
      participants: ['D', 'A', 'B', 'C'],
    });
    expect(schedule[2]).toEqual({
      date: '2025-01-03',
      dayOff: false,
      participants: ['C', 'D', 'A', 'B'],
    });
  });

  it('returns empty participants on daysOff without advancing rotation', () => {
    const schedule = generateOrderSchedule({
      startDate: '2025-01-01',
      daysOff: ['2025-01-03'],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule[2]).toEqual({
      date: '2025-01-03',
      dayOff: true,
      participants: [],
    });
    expect(schedule[3]).toEqual({
      date: '2025-01-04',
      dayOff: false,
      participants: ['C', 'D', 'A', 'B'],
    });
  });

  it('skips dayOff when counting active-day rotations', () => {
    const schedule = generateOrderSchedule({
      startDate: '2025-01-01',
      daysOff: ['2025-01-03'],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule[0].participants).toEqual(['A', 'B', 'C', 'D']);
    expect(schedule[1].participants).toEqual(['D', 'A', 'B', 'C']);
    expect(schedule[2].dayOff).toBe(true);
    expect(schedule[2].participants).toEqual([]);
    expect(schedule[3].participants).toEqual(['C', 'D', 'A', 'B']);
  });

  it('always generates exactly 20 entries', () => {
    const schedule = generateOrderSchedule({
      startDate: '2025-06-01',
      daysOff: ['2025-06-05', '2025-06-10'],
      participants: ['X', 'Y'],
    });

    expect(schedule).toHaveLength(20);
    expect(schedule[0].date).toBe('2025-06-01');
    expect(schedule[19].date).toBe(addDays('2025-06-01', 19));
  });

  it('handles a single participant', () => {
    const schedule = generateOrderSchedule({
      startDate: '2025-01-01',
      daysOff: [],
      participants: ['A'],
    });

    for (const day of schedule) {
      expect(day.participants).toEqual(['A']);
    }
  });

  it('handles dayOff on the first day', () => {
    const schedule = generateOrderSchedule({
      startDate: '2025-01-01',
      daysOff: ['2025-01-01'],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule[0]).toEqual({
      date: '2025-01-01',
      dayOff: true,
      participants: [],
    });
    expect(schedule[1]).toEqual({
      date: '2025-01-02',
      dayOff: false,
      participants: ['A', 'B', 'C', 'D'],
    });
  });

  it('handles dayOff on the last day', () => {
    const startDate = '2025-01-01';
    const lastDate = addDays(startDate, 19);

    const schedule = generateOrderSchedule({
      startDate,
      daysOff: [lastDate],
      participants: ['A', 'B'],
    });

    expect(schedule[19]).toEqual({
      date: lastDate,
      dayOff: true,
      participants: [],
    });
  });

  it('handles multiple consecutive daysOff', () => {
    const schedule = generateOrderSchedule({
      startDate: '2025-01-01',
      daysOff: ['2025-01-02', '2025-01-03', '2025-01-04'],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule[0].participants).toEqual(['A', 'B', 'C', 'D']);
    expect(schedule[1]).toEqual({
      date: '2025-01-02',
      dayOff: true,
      participants: [],
    });
    expect(schedule[2]).toEqual({
      date: '2025-01-03',
      dayOff: true,
      participants: [],
    });
    expect(schedule[3]).toEqual({
      date: '2025-01-04',
      dayOff: true,
      participants: [],
    });
    expect(schedule[4].participants).toEqual(['D', 'A', 'B', 'C']);
  });
});
