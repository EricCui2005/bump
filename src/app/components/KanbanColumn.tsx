"use client";

import { useState } from "react";
import type { PersonRow } from "@/lib/queries";
import { type ColumnDef } from "@/lib/columns";
import { PersonListCard } from "./PersonListCard";

const INITIAL_VISIBLE = 5;

export function KanbanColumn({
  column,
  people,
  onSelectPerson,
}: {
  column: ColumnDef;
  people: PersonRow[];
  onSelectPerson: (p: PersonRow) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? people : people.slice(0, INITIAL_VISIBLE);
  const hidden = people.length - visible.length;

  const populated = people.length > 0;

  // Column-level tint: overdue reddens only when populated, today always shows
  // a soft blue wash so it reads as the "act now" column.
  let containerTint = "border border-transparent";
  let titleClass = "text-bump-ink";
  if (column.id === "overdue") {
    titleClass = "text-bump-blue";
    if (populated) {
      containerTint = "bg-bump-red-wash border border-bump-red-edge";
    }
  } else if (column.id === "today") {
    titleClass = "text-bump-blue";
    containerTint = "bg-bump-blue-wash border border-bump-blue-edge";
  }

  return (
    <div className={`flex flex-col min-w-0 rounded-xl p-3 transition-colors ${containerTint}`}>
      <div className="mb-4 px-1">
        <h2 className={`text-base font-semibold tracking-tight ${titleClass}`}>
          {column.title}
        </h2>
        <p className="text-xs text-bump-ink-muted mt-1">
          {column.subtitleFor(people.length)}
        </p>
      </div>
      {people.length === 0 ? (
        <div className="text-xs text-bump-ink-subtle italic">—</div>
      ) : (
        <div className="space-y-3">
          {visible.map((p) => (
            <PersonListCard
              key={p.id}
              person={p}
              column={column.id}
              onClick={() => onSelectPerson(p)}
            />
          ))}
          {hidden > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="text-xs text-bump-ink-muted hover:text-bump-ink mt-2 pl-1"
            >
              Show {hidden} more
            </button>
          )}
        </div>
      )}
    </div>
  );
}
