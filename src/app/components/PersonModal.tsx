"use client";

import { useState, useTransition } from "react";
import type { PersonRow } from "@/lib/queries";
import { deletePerson, logFollowup, updatePerson } from "@/lib/actions";
import { Modal } from "./Modal";
import { PersonForm } from "./PersonForm";
import { getChannel } from "@/lib/channels";
import { cadenceLabel } from "@/lib/dates";

const DAY_MS = 24 * 60 * 60 * 1000;

function formatAbsolute(ms: number) {
  const d = new Date(ms);
  const now = new Date();
  const opts: Intl.DateTimeFormatOptions =
    d.getFullYear() === now.getFullYear()
      ? { month: "short", day: "numeric" }
      : { month: "short", day: "numeric", year: "numeric" };
  return d.toLocaleDateString(undefined, opts);
}

function formatDelta(ms: number) {
  const days = Math.round((ms - Date.now()) / DAY_MS);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  if (days > 0) return `in ${days}d`;
  return `${-days}d ago`;
}

export function PersonModal({
  person,
  open,
  onClose,
}: {
  person: PersonRow | null;
  open: boolean;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<"view" | "edit" | "log">("view");
  const [pending, startTransition] = useTransition();

  function close() {
    setMode("view");
    onClose();
  }

  if (!person) return null;

  const channel = getChannel(person.channel);

  function handleDelete() {
    if (!confirm(`Delete ${person!.name}? This removes all their follow-up history.`)) return;
    const fd = new FormData();
    fd.set("id", String(person!.id));
    startTransition(async () => {
      await deletePerson(fd);
      close();
    });
  }

  function handleLog(formData: FormData) {
    formData.set("personId", String(person!.id));
    startTransition(async () => {
      await logFollowup(formData);
      close();
    });
  }

  return (
    <Modal open={open} onClose={close} title={person.name} widthClass="max-w-xl">
      {mode === "edit" ? (
        <PersonForm
          person={person}
          onSubmit={updatePerson}
          onDone={close}
          onCancel={() => setMode("view")}
          submitLabel="Save"
        />
      ) : (
        <div className="space-y-5">
          {(person.title || person.organization) && (
            <div className="text-sm text-neutral-600 dark:text-neutral-400">
              {person.title}
              {person.title && person.organization && (
                <span className="text-neutral-400"> · </span>
              )}
              {person.organization}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <InfoCell label="Channel">
              {channel ? (
                <span className="inline-flex items-center gap-1.5">
                  <channel.Icon size={14} style={{ color: channel.color }} aria-hidden />
                  {channel.label}
                </span>
              ) : (
                person.channel
              )}
            </InfoCell>
            <InfoCell label="Cadence">
              {cadenceLabel(person.cadenceDays, person.includeWeekends)}
            </InfoCell>
            <InfoCell label="Last followed up">
              {person.lastFollowedUpAt ? (
                <>
                  {formatAbsolute(person.lastFollowedUpAt)}
                  <span className="text-neutral-500"> · {formatDelta(person.lastFollowedUpAt)}</span>
                </>
              ) : (
                <span className="text-neutral-400">never logged</span>
              )}
            </InfoCell>
            <InfoCell label="Next follow-up">
              {formatAbsolute(person.nextDueAt)}
              <span className="text-neutral-500"> · {formatDelta(person.nextDueAt)}</span>
            </InfoCell>
          </div>

          {person.note && (
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-neutral-500 mb-1">
                Note
              </div>
              <p className="text-sm text-neutral-800 dark:text-neutral-200">{person.note}</p>
            </div>
          )}
          {person.lastFollowupNote && (
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-neutral-500 mb-1">
                Last follow-up note
              </div>
              <p className="text-sm italic text-neutral-600 dark:text-neutral-300">
                &ldquo;{person.lastFollowupNote}&rdquo;
              </p>
            </div>
          )}

          {mode === "log" ? (
            <form action={handleLog} className="flex gap-2 items-start border-t border-neutral-200 dark:border-neutral-800 pt-4">
              <input
                name="note"
                autoFocus
                placeholder="Optional note about this follow-up"
                className="flex-1 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-bump-blue/25 focus:border-bump-blue"
              />
              <button
                type="submit"
                disabled={pending}
                className="px-3 py-2 text-sm rounded-md bg-bump-blue text-white hover:bg-bump-blue-hover disabled:opacity-50"
              >
                Log now
              </button>
              <button
                type="button"
                onClick={() => setMode("view")}
                className="px-3 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700"
              >
                Cancel
              </button>
            </form>
          ) : (
            <div className="flex flex-wrap gap-2 justify-between items-center border-t border-neutral-200 dark:border-neutral-800 pt-4">
              <button
                type="button"
                onClick={handleDelete}
                disabled={pending}
                className="text-sm text-neutral-500 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-50"
              >
                Delete
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode("edit")}
                  className="px-3 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setMode("log")}
                  className="px-3 py-2 text-sm rounded-md bg-bump-blue text-white hover:bg-bump-blue-hover"
                >
                  Log follow-up
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

function InfoCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-neutral-200 dark:border-neutral-800 px-3 py-2">
      <div className="text-[10px] font-medium uppercase tracking-wider text-neutral-500">
        {label}
      </div>
      <div className="text-sm text-neutral-800 dark:text-neutral-100 mt-0.5">{children}</div>
    </div>
  );
}
