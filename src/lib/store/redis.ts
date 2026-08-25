import { Redis } from "@upstash/redis";

let cached: Redis | null = null;

export function redis(): Redis {
  if (cached) return cached;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error(
      "Upstash Redis is not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in .env.local.",
    );
  }
  cached = new Redis({ url, token });
  return cached;
}

// Namespaced keys so multiple apps can share one Redis instance safely.
export const keys = {
  peopleHash: (uid: string) => `bump:${uid}:people`,
  followupsZset: (uid: string, personId: string) =>
    `bump:${uid}:person:${personId}:followups`,
};

// A follow-up stored inside the sorted set (score = followedUpAt ms).
export type FollowupRecord = {
  id: string;
  note: string | null;
};

// A person stored as one hash field.
export type PersonRecord = {
  id: string;
  name: string;
  channel: string;
  title: string | null;
  organization: string | null;
  note: string | null;
  cadenceDays: number;
  includeWeekends: boolean;
  createdAt: number;
};
