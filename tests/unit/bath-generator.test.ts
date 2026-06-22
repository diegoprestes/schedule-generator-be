import { describe, expect, it } from 'vitest';

import { generateBathSchedule } from '../../src/modules/baths/bath-generator.js';

function addDays(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

describe('generateBathSchedule', () => {
  it('generates 12 active days with initial pairs and progressive rotation', () => {
    const schedule = generateBathSchedule({
      startDate: '2025-01-01',
      daysOff: [],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule).toHaveLength(12);
    expect(schedule[0]).toEqual({
      date: '2025-01-01',
      firstPair: ['A', 'B'],
      secondPair: ['C', 'D'],
    });
    expect(schedule[1]).toEqual({
      date: '2025-01-02',
      firstPair: ['A', 'C'],
      secondPair: ['B', 'D'],
    });
    expect(schedule[2]).toEqual({
      date: '2025-01-03',
      firstPair: ['A', 'D'],
      secondPair: ['B', 'C'],
    });
    expect(schedule[3]).toEqual({
      date: '2025-01-04',
      firstPair: ['A', 'B'],
      secondPair: ['D', 'C'],
    });
    expect(schedule[4]).toEqual({
      date: '2025-01-05',
      firstPair: ['A', 'C'],
      secondPair: ['D', 'B'],
    });
  });

  it('rotates pairs from the second active day onward', () => {
    const schedule = generateBathSchedule({
      startDate: '2026-06-13',
      daysOff: [],
      participants: ['Jessica', 'Bete', 'Francine', 'Luana'],
    });

    expect(schedule[0]).toEqual({
      date: '2026-06-13',
      firstPair: ['Jessica', 'Bete'],
      secondPair: ['Francine', 'Luana'],
    });
    expect(schedule[1]).toEqual({
      date: '2026-06-14',
      firstPair: ['Jessica', 'Francine'],
      secondPair: ['Bete', 'Luana'],
    });
    expect(schedule[0]).not.toEqual(schedule[1]);
  });

  it('skips daysOff while keeping 12 active days and rotation by active day', () => {
    const schedule = generateBathSchedule({
      startDate: '2025-01-01',
      daysOff: ['2025-01-03'],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule).toHaveLength(12);
    expect(schedule[0].date).toBe('2025-01-01');
    expect(schedule[1].date).toBe('2025-01-02');
    expect(schedule[2].date).toBe('2025-01-04');
    expect(schedule[0]).toEqual({
      date: '2025-01-01',
      firstPair: ['A', 'B'],
      secondPair: ['C', 'D'],
    });
    expect(schedule[1]).toEqual({
      date: '2025-01-02',
      firstPair: ['A', 'C'],
      secondPair: ['B', 'D'],
    });
    expect(schedule[2]).toEqual({
      date: '2025-01-04',
      firstPair: ['A', 'D'],
      secondPair: ['B', 'C'],
    });
  });

  it('covers all 4 participants in each day with distinct pairs', () => {
    const schedule = generateBathSchedule({
      startDate: '2025-06-01',
      daysOff: ['2025-06-05', '2025-06-10'],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule).toHaveLength(12);

    for (const day of schedule) {
      const allParticipants = [...day.firstPair, ...day.secondPair];
      expect(allParticipants).toHaveLength(4);
      expect(new Set(allParticipants).size).toBe(4);
      expect(new Set(day.firstPair).size).toBe(2);
      expect(new Set(day.secondPair).size).toBe(2);
    }
  });

  it('skips dayOff on the first day and still produces 12 active entries', () => {
    const schedule = generateBathSchedule({
      startDate: '2025-01-01',
      daysOff: ['2025-01-01'],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule).toHaveLength(12);
    expect(schedule[0].date).toBe('2025-01-02');
    expect(schedule[0]).toEqual({
      date: '2025-01-02',
      firstPair: ['A', 'B'],
      secondPair: ['C', 'D'],
    });
  });

  it('extends calendar range when multiple daysOff are present', () => {
    const schedule = generateBathSchedule({
      startDate: '2025-01-01',
      daysOff: ['2025-01-02', '2025-01-03', '2025-01-04'],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule).toHaveLength(12);
    expect(schedule[0].date).toBe('2025-01-01');
    expect(schedule[1].date).toBe('2025-01-05');
    expect(schedule[11].date).toBe(addDays('2025-01-01', 14));
  });
});
