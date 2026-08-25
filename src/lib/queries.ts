import { db } from "./db";
import { people, followups } from "./db/schema";
import { desc, eq } from "drizzle-orm";
import { computeNextDueAt } from "./dates";

const DAY_MS = 24 * 60 * 60 * 1000;

export type PersonRow = {
  id: number;
  name: string;
  channel: string;
  title: string | null;
  organization: string | null;
  note: string | null;
  cadenceDays: number;
  includeWeekends: boolean;
  createdAt: number;
  lastFollowedUpAt: number | null;
  lastFollowupNote: string | null;
  nextDueAt: number;
  daysUntilDue: number;
  isOverdue: boolean;
};

export function listPeople(): PersonRow[] {
  const peopleRows = db.select().from(people).all();
  const followupRows = db.select().from(followups).orderBy(desc(followups.followedUpAt)).all();

  const latestByPerson = new Map<number, { at: number; note: string | null }>();
  for (const f of followupRows) {
    if (!latestByPerson.has(f.personId)) {
      latestByPerson.set(f.personId, { at: f.followedUpAt, note: f.note });
    }
  }

  const now = Date.now();
  const rows: PersonRow[] = peopleRows.map((p) => {
    const latest = latestByPerson.get(p.id) ?? null;
    const lastFollowedUpAt = latest?.at ?? null;
    const anchor = lastFollowedUpAt ?? p.createdAt;
    const nextDueAt = computeNextDueAt(anchor, p.cadenceDays, p.includeWeekends);
    const daysUntilDue = Math.ceil((nextDueAt - now) / DAY_MS);
    return {
      id: p.id,
      name: p.name,
      channel: p.channel,
      title: p.title,
      organization: p.organization,
      note: p.note,
      cadenceDays: p.cadenceDays,
      includeWeekends: p.includeWeekends,
      createdAt: p.createdAt,
      lastFollowedUpAt,
      lastFollowupNote: latest?.note ?? null,
      nextDueAt,
      daysUntilDue,
      isOverdue: nextDueAt <= now,
    };
  });

  rows.sort((a, b) => a.nextDueAt - b.nextDueAt);
  return rows;
}

export function getFollowupHistory(personId: number) {
  return db
    .select()
    .from(followups)
    .where(eq(followups.personId, personId))
    .orderBy(desc(followups.followedUpAt))
    .all();
}
