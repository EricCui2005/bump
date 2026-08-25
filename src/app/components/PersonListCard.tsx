"use client";

import { useTransition } from "react";
import type { PersonRow } from "@/lib/queries";
import type { ColumnId } from "@/lib/columns";
import { getChannel } from "@/lib/channels";
import { cadenceLabel } from "@/lib/dates";
import { deletePerson } from "@/lib/actions";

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
  const [resolving, startResolve] = useTransition();
  const status = statusFor(person, column);
  const showSubtitle = column === "overdue" || column === "today";
  const showNote = column === "overdue" && !!person.note;

  function handleResolve(e: React.MouseEvent | React.KeyboardEvent) {
    e.stopPropagation();
    const fd = new FormData();
    fd.set("id", person.id);
    startResolve(async () => {
      await deletePerson(fd);
    });
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      aria-label={person.name}
      className={`bump-card relative w-full text-left px-4 py-3.5 pr-9 cursor-pointer focus:outline-none focus:ring-2 focus:ring-bump-blue/30 ${
        resolving ? "opacity-50 pointer-events-none" : ""
      }`}
    >
      <button
        type="button"
        onClick={handleResolve}
        disabled={resolving}
        title="Mark as resolved — remove from list"
        aria-label={`Mark ${person.name} as resolved`}
        className="absolute top-2 right-2 h-6 w-6 rounded-full flex items-center justify-center text-bump-ink-subtle hover:text-white hover:bg-bump-blue transition-colors focus:outline-none focus:ring-2 focus:ring-bump-blue/40"
      >
        <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path
            fillRule="evenodd"
            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
            clipRule="evenodd"
          />
        </svg>
      </button>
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
    </div>
  );
}
