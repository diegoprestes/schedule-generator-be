export type NurseShiftPerson = {
  name: string;
  shiftTime: string;
};

export type NurseShiftDay = {
  date: string;
  people: NurseShiftPerson[];
};

export type GenerateNurseShiftScheduleInput = {
  startDate: string;
  assignments: NurseShiftPerson[];
};

const WORKED_DAYS_COUNT = 15;

function addDays(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function rotateNames(names: string[]): string[] {
  if (names.length <= 1) {
    return [...names];
  }

  const last = names[names.length - 1];
  return [last, ...names.slice(0, -1)];
}

export function generateNurseShiftSchedule(
  input: GenerateNurseShiftScheduleInput,
): NurseShiftDay[] {
  const { startDate, assignments } = input;
  const shiftTimes = assignments.map((person) => person.shiftTime);
  let currentNames = assignments.map((person) => person.name);
  const schedule: NurseShiftDay[] = [];

  for (let index = 0; index < WORKED_DAYS_COUNT; index++) {
    const date = addDays(startDate, index * 2);

    schedule.push({
      date,
      people: currentNames.map((name, position) => ({
        name,
        shiftTime: shiftTimes[position],
      })),
    });

    currentNames = rotateNames(currentNames);
  }

  return schedule;
}
