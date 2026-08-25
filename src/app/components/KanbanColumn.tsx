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

  const titleClass =
    column.accent === "blue" ? "text-bump-blue" : "text-bump-ink";

  return (
    <div className="flex flex-col min-w-0">
      <div className="mb-4">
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
