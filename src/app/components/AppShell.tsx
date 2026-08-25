"use client";

import { useMemo, useState } from "react";
import type { PersonRow } from "@/lib/queries";
import { COLUMNS, groupByColumn } from "@/lib/columns";
import { BumpLogo } from "./BumpLogo";
import { KanbanColumn } from "./KanbanColumn";
import { AddPersonModal } from "./AddPersonModal";
import { PersonModal } from "./PersonModal";

export function AppShell({ people }: { people: PersonRow[] }) {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [selected, setSelected] = useState<PersonRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return people;
    return people.filter((p) => {
      const hay = `${p.name} ${p.title ?? ""} ${p.organization ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [people, search]);

  const buckets = useMemo(() => groupByColumn(filtered), [filtered]);

  return (
    <div className="min-h-screen bg-bump-canvas">
      <header className="bg-bump-canvas">
        <div className="mx-auto max-w-[1400px] px-8 py-6 flex items-center gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <BumpLogo />
            <span className="text-xl font-semibold text-bump-ink tracking-tight">
              Bump
            </span>
          </div>
          <div className="ml-auto flex items-center gap-3 w-full max-w-md">
            <label className="flex-1 relative">
              <span className="sr-only">Find a person</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find a person"
                className="w-full rounded-lg border border-bump-divider bg-bump-surface px-3.5 py-2 text-sm text-bump-ink placeholder:text-bump-ink-subtle focus:outline-none focus:border-bump-blue focus:ring-2 focus:ring-bump-blue/20"
              />
            </label>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-bump-blue text-bump-blue bg-bump-surface hover:bg-bump-blue-soft transition-colors shrink-0"
            >
              Add someone
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-8 pb-16">
        {people.length === 0 ? (
          <EmptyState onAdd={() => setAddOpen(true)} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                column={col}
                people={buckets[col.id]}
                onSelectPerson={setSelected}
              />
            ))}
          </div>
        )}
      </main>

      <AddPersonModal open={addOpen} onClose={() => setAddOpen(false)} />
      <PersonModal
        person={selected}
        open={selected !== null}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="bump-card px-8 py-16 text-center">
      <p className="text-bump-ink-muted">
        No one to follow up with yet.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-4 px-4 py-2 text-sm font-medium rounded-lg border border-bump-blue text-bump-blue bg-bump-surface hover:bg-bump-blue-soft transition-colors"
      >
        Add your first person
      </button>
    </div>
  );
}
