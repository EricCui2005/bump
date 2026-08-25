"use client";

import { useState } from "react";

export function CadenceControls({
  defaultDays = 3,
  defaultIncludeWeekends = false,
}: {
  defaultDays?: number;
  defaultIncludeWeekends?: boolean;
}) {
  const [includeWeekends, setIncludeWeekends] = useState(defaultIncludeWeekends);
  const unit = includeWeekends ? "days" : "workdays";

  return (
    <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
      <label className="block">
        <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 uppercase tracking-wide">
          Bump reminder every ({unit})
        </span>
        <input
          name="cadenceDays"
          type="number"
          min={1}
          required
          defaultValue={defaultDays}
          className="mt-1 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500"
        />
      </label>
      <label className="flex items-start gap-2 pb-2 cursor-pointer">
        <input
          name="includeWeekends"
          type="checkbox"
          checked={includeWeekends}
          onChange={(e) => setIncludeWeekends(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-neutral-300 dark:border-neutral-700"
        />
        <span className="text-sm text-neutral-700 dark:text-neutral-300 leading-tight">
          Include weekends
          <span className="block text-xs text-neutral-500 dark:text-neutral-400">
            Off = count workdays only (Mon–Fri)
          </span>
        </span>
      </label>
    </div>
  );
}
