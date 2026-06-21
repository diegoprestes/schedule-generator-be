export type GenerateRoutineScheduleInput = {
  startDate: string;
  tasks: string[];
  participants: string[];
};

export type RoutineWeek = {
  date: string;
  participants: string[];
};

const SCHEDULE_LENGTH = 4;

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

  const [first, ...rest] = participants;
  return [...rest, first];
}

export function generateRoutineSchedule(input: GenerateRoutineScheduleInput): RoutineWeek[] {
  const { startDate, participants } = input;
  const schedule: RoutineWeek[] = [];
  let currentOrder = [...participants];

  for (let i = 0; i < SCHEDULE_LENGTH; i++) {
    const date = addDays(startDate, i * 7);

    schedule.push({
      date,
      participants: [...currentOrder],
    });
    currentOrder = rotateParticipants(currentOrder);
  }

  return schedule;
}
