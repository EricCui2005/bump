import { requireUserId } from "@/auth";
import { computeNextDueAt } from "./dates";
import { keys, redis, type FollowupRecord, type PersonRecord } from "./store/redis";

const DAY_MS = 24 * 60 * 60 * 1000;

export type PersonRow = {
  id: string;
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

function parseHashValue(raw: unknown): PersonRecord | null {
  if (raw == null) return null;
  if (typeof raw === "object") return raw as PersonRecord;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as PersonRecord;
    } catch {
      return null;
    }
  }
  return null;
}

function parseZMember(raw: unknown): FollowupRecord | null {
  if (raw == null) return null;
  if (typeof raw === "object") return raw as FollowupRecord;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as FollowupRecord;
    } catch {
      return null;
    }
  }
  return null;
}

export async function listPeople(): Promise<PersonRow[]> {
  const uid = await requireUserId();
  const r = redis();

  const peopleHash =
    (await r.hgetall<Record<string, PersonRecord>>(keys.peopleHash(uid))) ?? {};
  const ids = Object.keys(peopleHash);
  if (ids.length === 0) return [];

  // Fetch the latest followup (member + score) for every person in one pipeline.
  const pipeline = r.pipeline();
  for (const id of ids) {
    pipeline.zrange(keys.followupsZset(uid, id), 0, 0, {
      rev: true,
      withScores: true,
    });
  }
  const latestResults = (await pipeline.exec()) as Array<unknown[]>;

  const now = Date.now();

  const rows: PersonRow[] = ids.map((id, i) => {
    const person = parseHashValue(peopleHash[id])!;
    const zres = latestResults[i] ?? [];
    // zrange withScores returns [member, score] flat pair for a single result.
    const lastMemberRaw = zres[0];
    const lastScore = typeof zres[1] === "number" ? (zres[1] as number) : null;
    const lastFollowup = parseZMember(lastMemberRaw);
    const lastFollowedUpAt = lastScore;
    const anchor = lastFollowedUpAt ?? person.createdAt;
    const nextDueAt = computeNextDueAt(anchor, person.cadenceDays, person.includeWeekends);
    const daysUntilDue = Math.ceil((nextDueAt - now) / DAY_MS);
    return {
      id: person.id,
      name: person.name,
      channel: person.channel,
      title: person.title,
      organization: person.organization,
      note: person.note,
      cadenceDays: person.cadenceDays,
      includeWeekends: person.includeWeekends,
      createdAt: person.createdAt,
      lastFollowedUpAt,
      lastFollowupNote: lastFollowup?.note ?? null,
      nextDueAt,
      daysUntilDue,
      isOverdue: nextDueAt <= now,
    };
  });

  rows.sort((a, b) => a.nextDueAt - b.nextDueAt);
  return rows;
}
