export type GenerateOrderScheduleInput = {
  startDate: string;
  daysOff: string[];
  participants: string[];
};

export type ScheduleDay = {
  date: string;
  dayOff: boolean;
  participants: string[];
};

const SCHEDULE_LENGTH = 20;

function addDays(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function rotateParticipants(participants: string[]): string[] {
  if (participants.length <= 1) {
    return [...participants];
  }

  const last = participants[participants.length - 1];
  return [last, ...participants.slice(0, -1)];
}

export function generateOrderSchedule(input: GenerateOrderScheduleInput): ScheduleDay[] {
  const { startDate, daysOff, participants } = input;
  const daysOffSet = new Set(daysOff);
  const schedule: ScheduleDay[] = [];
  let currentOrder = [...participants];

  for (let i = 0; i < SCHEDULE_LENGTH; i++) {
    const date = addDays(startDate, i);

    if (daysOffSet.has(date)) {
      schedule.push({ date, dayOff: true, participants: [] });
      continue;
    }

    schedule.push({
      date,
      dayOff: false,
      participants: [...currentOrder],
    });
    currentOrder = rotateParticipants(currentOrder);
  }

  return schedule;
}
