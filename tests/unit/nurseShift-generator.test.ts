import { describe, expect, it } from 'vitest';

import { generateNurseShiftSchedule } from '../../src/modules/nurseShift/nurseShift-generator.js';

describe('generateNurseShiftSchedule', () => {
  it('generates 15 worked days every two calendar days', () => {
    const schedule = generateNurseShiftSchedule({
      startDate: '2025-01-01',
      assignments: [{ name: 'A', shiftTime: '08:00' }],
    });

    expect(schedule).toHaveLength(15);
    expect(schedule[0].date).toBe('2025-01-01');
    expect(schedule[1].date).toBe('2025-01-03');
    expect(schedule[14].date).toBe('2025-01-29');
  });

  it('rotates names while keeping shiftTime fixed per position', () => {
    const schedule = generateNurseShiftSchedule({
      startDate: '2025-01-01',
      assignments: [
        { name: 'A', shiftTime: '08:00' },
        { name: 'B', shiftTime: '16:00' },
        { name: 'C', shiftTime: '00:00' },
      ],
    });

    expect(schedule[0].people).toEqual([
      { name: 'A', shiftTime: '08:00' },
      { name: 'B', shiftTime: '16:00' },
      { name: 'C', shiftTime: '00:00' },
    ]);
    expect(schedule[1].people).toEqual([
      { name: 'C', shiftTime: '08:00' },
      { name: 'A', shiftTime: '16:00' },
      { name: 'B', shiftTime: '00:00' },
    ]);
    expect(schedule[2].people).toEqual([
      { name: 'B', shiftTime: '08:00' },
      { name: 'C', shiftTime: '16:00' },
      { name: 'A', shiftTime: '00:00' },
    ]);
    expect(schedule[3].people).toEqual([
      { name: 'A', shiftTime: '08:00' },
      { name: 'B', shiftTime: '16:00' },
      { name: 'C', shiftTime: '00:00' },
    ]);
  });
});
