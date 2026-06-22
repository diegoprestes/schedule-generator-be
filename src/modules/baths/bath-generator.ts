export type GenerateBathScheduleInput = {
  startDate: string;
  daysOff: string[];
  participants: string[];
};

export type BathDay = {
  date: string;
  firstPair: string[];
  secondPair: string[];
};

const SCHEDULE_LENGTH = 12;

function addDays(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

type Pairs = {
  firstPair: string[];
  secondPair: string[];
};

function initialPairs(participants: string[]): Pairs {
  return {
    firstPair: [participants[0], participants[1]],
    secondPair: [participants[2], participants[3]],
  };
}

function swapOneMember(pairs: Pairs, activeCount: number): Pairs {
  const firstPair = [...pairs.firstPair];
  const secondPair = [...pairs.secondPair];
  const targetIndex = activeCount % 2 === 1 ? 0 : 1;

  const temp = firstPair[1];
  firstPair[1] = secondPair[targetIndex];
  secondPair[targetIndex] = temp;

  return { firstPair, secondPair };
}

export function generateBathSchedule(input: GenerateBathScheduleInput): BathDay[] {
  const { startDate, daysOff, participants } = input;
  const daysOffSet = new Set(daysOff);
  const schedule: BathDay[] = [];
  let calendarDate = startDate;
  let activeCount = 0;
  let pairs = initialPairs(participants);

  while (activeCount < SCHEDULE_LENGTH) {
    if (daysOffSet.has(calendarDate)) {
      calendarDate = addDays(calendarDate, 1);
      continue;
    }

    if (activeCount > 0) {
      pairs = swapOneMember(pairs, activeCount);
    }

    schedule.push({
      date: calendarDate,
      firstPair: [...pairs.firstPair],
      secondPair: [...pairs.secondPair],
    });

    activeCount++;
    calendarDate = addDays(calendarDate, 1);
  }

  return schedule;
}
