"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { requireUserId } from "@/auth";
import { isChannelId } from "./channels";
import { keys, redis, type FollowupRecord, type PersonRecord } from "./store/redis";

function parseCadence(raw: FormDataEntryValue | null): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) throw new Error("Cadence must be a positive number of days");
  return Math.round(n);
}

function requireString(raw: FormDataEntryValue | null, field: string): string {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s) throw new Error(`${field} is required`);
  return s;
}

function optionalString(raw: FormDataEntryValue | null): string | null {
  const s = typeof raw === "string" ? raw.trim() : "";
  return s || null;
}

function requireChannel(raw: FormDataEntryValue | null): string {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!isChannelId(s)) throw new Error("Pick a channel");
  return s;
}

function parseCheckbox(raw: FormDataEntryValue | null): boolean {
  return raw === "on" || raw === "true" || raw === "1";
}

async function readPerson(uid: string, personId: string): Promise<PersonRecord> {
  const r = redis();
  const raw = await r.hget<PersonRecord | string>(keys.peopleHash(uid), personId);
  if (raw == null) throw new Error("Person not found");
  return typeof raw === "string" ? (JSON.parse(raw) as PersonRecord) : raw;
}

export async function addPerson(formData: FormData) {
  const uid = await requireUserId();
  const record: PersonRecord = {
    id: randomUUID(),
    name: requireString(formData.get("name"), "Name"),
    channel: requireChannel(formData.get("channel")),
    title: optionalString(formData.get("title")),
    organization: optionalString(formData.get("organization")),
    note: optionalString(formData.get("note")),
    cadenceDays: parseCadence(formData.get("cadenceDays")),
    includeWeekends: parseCheckbox(formData.get("includeWeekends")),
    createdAt: Date.now(),
  };
  await redis().hset(keys.peopleHash(uid), { [record.id]: record });
  revalidatePath("/");
}

export async function updatePerson(formData: FormData) {
  const uid = await requireUserId();
  const id = typeof formData.get("id") === "string" ? String(formData.get("id")) : "";
  if (!id) throw new Error("Invalid id");
  const existing = await readPerson(uid, id);
  const updated: PersonRecord = {
    ...existing,
    name: requireString(formData.get("name"), "Name"),
    channel: requireChannel(formData.get("channel")),
    title: optionalString(formData.get("title")),
    organization: optionalString(formData.get("organization")),
    note: optionalString(formData.get("note")),
    cadenceDays: parseCadence(formData.get("cadenceDays")),
    includeWeekends: parseCheckbox(formData.get("includeWeekends")),
  };
  await redis().hset(keys.peopleHash(uid), { [id]: updated });
  revalidatePath("/");
}

export async function deletePerson(formData: FormData) {
  const uid = await requireUserId();
  const id = typeof formData.get("id") === "string" ? String(formData.get("id")) : "";
  if (!id) throw new Error("Invalid id");
  const r = redis();
  const pipeline = r.pipeline();
  pipeline.hdel(keys.peopleHash(uid), id);
  pipeline.del(keys.followupsZset(uid, id));
  await pipeline.exec();
  revalidatePath("/");
}

export async function logFollowup(formData: FormData) {
  const uid = await requireUserId();
  const personId = typeof formData.get("personId") === "string" ? String(formData.get("personId")) : "";
  if (!personId) throw new Error("Invalid personId");
  const record: FollowupRecord = {
    id: randomUUID(),
    note: optionalString(formData.get("note")),
  };
  await redis().zadd(keys.followupsZset(uid, personId), {
    score: Date.now(),
    member: record,
  });
  revalidatePath("/");
}
