import type { PersonRow } from "./queries";

const DAY_MS = 24 * 60 * 60 * 1000;
const KEPT_WARM_WINDOW_MS = 7 * DAY_MS;

export type ColumnId = "overdue" | "today" | "coming_up" | "kept_warm";

export type ColumnDef = {
  id: ColumnId;
  title: string;
  accent: "blue" | "dark";
  subtitleFor: (count: number) => string;
};

export const COLUMNS: ColumnDef[] = [
  {
    id: "overdue",
    title: "Overdue",
    accent: "blue",
    subtitleFor: (n) => `${n} · past their date`,
  },
  {
    id: "today",
    title: "Follow up today",
    accent: "dark",
    subtitleFor: (n) => `${n} · due today`,
  },
  {
    id: "coming_up",
    title: "Coming up",
    accent: "dark",
    subtitleFor: (n) => `${n} · scheduled`,
  },
  {
    id: "kept_warm",
    title: "Kept warm",
    accent: "dark",
    subtitleFor: () => "recently bumped",
  },
];

function startOfLocalToday(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function assignColumn(person: PersonRow): ColumnId {
  const todayStart = startOfLocalToday();
  const tomorrowStart = todayStart + DAY_MS;

  if (person.nextDueAt < todayStart) return "overdue";
  if (person.nextDueAt < tomorrowStart) return "today";

  const now = Date.now();
  if (
    person.lastFollowedUpAt != null &&
    now - person.lastFollowedUpAt <= KEPT_WARM_WINDOW_MS
  ) {
    return "kept_warm";
  }
  return "coming_up";
}

export type PeopleByColumn = Record<ColumnId, PersonRow[]>;

export function groupByColumn(people: PersonRow[]): PeopleByColumn {
  const buckets: PeopleByColumn = {
    overdue: [],
    today: [],
    coming_up: [],
    kept_warm: [],
  };
  for (const p of people) buckets[assignColumn(p)].push(p);

  // sort each column
  buckets.overdue.sort((a, b) => a.nextDueAt - b.nextDueAt); // most overdue first
  buckets.today.sort((a, b) => a.name.localeCompare(b.name));
  buckets.coming_up.sort((a, b) => a.nextDueAt - b.nextDueAt); // soonest first
  buckets.kept_warm.sort(
    (a, b) => (b.lastFollowedUpAt ?? 0) - (a.lastFollowedUpAt ?? 0),
  ); // most recent touch first
  return buckets;
}
