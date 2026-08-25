"use client";

import type { PersonRow } from "@/lib/queries";
import type { ColumnId } from "@/lib/columns";
import { getChannel } from "@/lib/channels";
import { cadenceLabel } from "@/lib/dates";

const DAY_MS = 24 * 60 * 60 * 1000;

function channelLabel(id: string) {
  return getChannel(id)?.label ?? id;
}

function daysBetween(msA: number, msB: number) {
  return Math.round((msA - msB) / DAY_MS);
}

function absShort(ms: number) {
  const d = new Date(ms);
  const now = new Date();
  const opts: Intl.DateTimeFormatOptions =
    d.getFullYear() === now.getFullYear()
      ? { month: "short", day: "numeric" }
      : { month: "short", day: "numeric", year: "numeric" };
  return d.toLocaleDateString(undefined, opts);
}

function relativePast(ms: number): string {
  const days = daysBetween(Date.now(), ms);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 14) return "last week";
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

function statusFor(person: PersonRow, column: ColumnId): { text: string; className: string } {
  const chLabel = channelLabel(person.channel);
  const cadence = cadenceLabel(person.cadenceDays, person.includeWeekends);
  const overdueDays = Math.max(0, -daysBetween(person.nextDueAt, Date.now()));

  switch (column) {
    case "overdue":
      return {
        text: `${overdueDays} day${overdueDays === 1 ? "" : "s"} over · ${chLabel}`,
        className: "text-bump-red",
      };
    case "today":
      return {
        text: `Due today · ${chLabel}`,
        className: "text-bump-ink",
      };
    case "coming_up":
      return {
        text: `${absShort(person.nextDueAt)} · ${cadence}`,
        className: "text-bump-ink-muted",
      };
    case "kept_warm":
      return {
        text: person.lastFollowedUpAt
          ? `${relativePast(person.lastFollowedUpAt)} · ${chLabel}`
          : `no touches · ${chLabel}`,
        className: "text-bump-ink-muted",
      };
  }
}

export function PersonListCard({
  person,
  column,
  onClick,
}: {
  person: PersonRow;
  column: ColumnId;
  onClick: () => void;
}) {
  const status = statusFor(person, column);
  const showSubtitle = column === "overdue" || column === "today";
  const showNote = column === "overdue" && !!person.note;

  return (
    <button
      type="button"
      onClick={onClick}
      className="bump-card w-full text-left px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-bump-blue/30"
    >
      <div className="text-sm font-semibold text-bump-ink">
        {person.name}
      </div>
      {showSubtitle && (person.title || person.organization) && (
        <div className="mt-0.5 text-xs text-bump-ink-muted">
          {person.title}
          {person.title && person.organization && (
            <span className="text-bump-ink-subtle"> · </span>
          )}
          {person.organization}
        </div>
      )}
      {showNote && (
        <p className="mt-2 text-xs text-bump-ink-muted leading-relaxed line-clamp-3">
          {person.note}
        </p>
      )}
      <div className={`mt-3 text-xs font-medium ${status.className}`}>
        {status.text}
      </div>
    </button>
  );
}
