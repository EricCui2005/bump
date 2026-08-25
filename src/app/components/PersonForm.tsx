"use client";

import { useState, useTransition } from "react";
import type { PersonRow } from "@/lib/queries";
import { ChannelSelect } from "./ChannelSelect";
import { CadenceControls } from "./CadenceControls";
import { isChannelId, type ChannelId } from "@/lib/channels";

type Props = {
  person?: PersonRow;
  onSubmit: (formData: FormData) => Promise<void>;
  onDone: () => void;
  onCancel: () => void;
  submitLabel: string;
};

export function PersonForm({ person, onSubmit, onDone, onCancel, submitLabel }: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const channelDefault: ChannelId =
    person && isChannelId(person.channel) ? person.channel : "outlook";

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        if (person) formData.set("id", String(person.id));
        await onSubmit(formData);
        onDone();
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          label="Name"
          name="name"
          required
          defaultValue={person?.name}
          placeholder="Jane Chen"
        />
        <label className="block">
          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">
            Channel
          </span>
          <ChannelSelect name="channel" required defaultValue={channelDefault} />
        </label>
        <Field
          label="Title"
          name="title"
          defaultValue={person?.title ?? ""}
          placeholder="Product Manager (optional)"
        />
        <Field
          label="Organization"
          name="organization"
          defaultValue={person?.organization ?? ""}
          placeholder="Acme Inc. (optional)"
        />
        <CadenceControls
          defaultDays={person?.cadenceDays ?? 3}
          defaultIncludeWeekends={person?.includeWeekends ?? false}
        />
      </div>
      <label className="block">
        <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">
          Note (optional)
        </span>
        <textarea
          name="note"
          rows={2}
          defaultValue={person?.note ?? ""}
          className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-bump-blue/25 focus:border-bump-blue"
          placeholder="What's this follow-up about?"
        />
      </label>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="flex gap-2 justify-end pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm rounded-md border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2 text-sm rounded-lg bg-bump-blue text-white hover:bg-bump-blue-hover disabled:opacity-50"
        >
          {pending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  ...inputProps
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">
        {label}
      </span>
      <input
        {...inputProps}
        className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-bump-blue/25 focus:border-bump-blue"
      />
    </label>
  );
}
