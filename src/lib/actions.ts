"use server";

import { revalidatePath } from "next/cache";
import { db } from "./db";
import { people, followups } from "./db/schema";
import { isChannelId } from "./channels";
import { eq } from "drizzle-orm";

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

function requireChannel(raw: FormDataEntryValue | null): string {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!isChannelId(s)) throw new Error("Pick a channel");
  return s;
}

function optionalString(raw: FormDataEntryValue | null): string | null {
  const s = typeof raw === "string" ? raw.trim() : "";
  return s || null;
}

function parseCheckbox(raw: FormDataEntryValue | null): boolean {
  return raw === "on" || raw === "true" || raw === "1";
}

export async function addPerson(formData: FormData) {
  const now = Date.now();
  await db.insert(people).values({
    name: requireString(formData.get("name"), "Name"),
    channel: requireChannel(formData.get("channel")),
    title: optionalString(formData.get("title")),
    organization: optionalString(formData.get("organization")),
    note: optionalString(formData.get("note")),
    cadenceDays: parseCadence(formData.get("cadenceDays")),
    includeWeekends: parseCheckbox(formData.get("includeWeekends")),
    createdAt: now,
  });
  revalidatePath("/");
}

export async function updatePerson(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) throw new Error("Invalid id");
  await db
    .update(people)
    .set({
      name: requireString(formData.get("name"), "Name"),
      channel: requireChannel(formData.get("channel")),
      title: optionalString(formData.get("title")),
      organization: optionalString(formData.get("organization")),
      note: optionalString(formData.get("note")),
      cadenceDays: parseCadence(formData.get("cadenceDays")),
      includeWeekends: parseCheckbox(formData.get("includeWeekends")),
    })
    .where(eq(people.id, id));
  revalidatePath("/");
}

export async function deletePerson(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) throw new Error("Invalid id");
  await db.delete(people).where(eq(people.id, id));
  revalidatePath("/");
}

export async function logFollowup(formData: FormData) {
  const personId = Number(formData.get("personId"));
  if (!Number.isInteger(personId)) throw new Error("Invalid personId");
  const now = Date.now();
  await db.insert(followups).values({
    personId,
    followedUpAt: now,
    note: optionalString(formData.get("note")),
  });
  revalidatePath("/");
}
