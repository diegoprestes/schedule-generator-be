import { describe, expect, it } from 'vitest';
import { generateRoutineSchedule } from '../../src/modules/routines/routine-generator.js';

function addDays(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

describe('generateRoutineSchedule', () => {
  it('generates 4 weeks with consecutive Monday dates', () => {
    const schedule = generateRoutineSchedule({
      startDate: '2025-06-02',
      tasks: ['task1', 'task2'],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule).toHaveLength(4);
    expect(schedule[0].date).toBe('2025-06-02');
    expect(schedule[1].date).toBe(addDays('2025-06-02', 7));
    expect(schedule[2].date).toBe(addDays('2025-06-02', 14));
    expect(schedule[3].date).toBe(addDays('2025-06-02', 21));
  });

  it('rotates participants first to end each week', () => {
    const schedule = generateRoutineSchedule({
      startDate: '2025-06-02',
      tasks: [],
      participants: ['A', 'B', 'C', 'D'],
    });

    expect(schedule[0].participants).toEqual(['A', 'B', 'C', 'D']);
    expect(schedule[1].participants).toEqual(['B', 'C', 'D', 'A']);
    expect(schedule[2].participants).toEqual(['C', 'D', 'A', 'B']);
    expect(schedule[3].participants).toEqual(['D', 'A', 'B', 'C']);
  });

  it('handles a single participant without rotation', () => {
    const schedule = generateRoutineSchedule({
      startDate: '2025-06-02',
      tasks: [],
      participants: ['A'],
    });

    for (const week of schedule) {
      expect(week.participants).toEqual(['A']);
    }
  });

  it('does not include tasks in the schedule output', () => {
    const schedule = generateRoutineSchedule({
      startDate: '2025-06-02',
      tasks: ['task1', 'task2'],
      participants: ['A', 'B'],
    });

    for (const week of schedule) {
      expect(week).not.toHaveProperty('tasks');
      expect(week).toEqual({
        date: expect.any(String),
        participants: expect.any(Array),
      });
    }
  });
});
