const DAY_MS = 24 * 60 * 60 * 1000;

export function isWeekend(d: Date): boolean {
  const dow = d.getDay();
  return dow === 0 || dow === 6;
}

// Add N whole calendar days to a timestamp.
export function addCalendarDays(startMs: number, days: number): number {
  return startMs + days * DAY_MS;
}

// Add N workdays (Mon–Fri) to a timestamp. Skips any weekend it crosses.
// If start is on a weekend, the first added workday lands on the next Monday.
export function addWorkdays(startMs: number, days: number): number {
  if (days === 0) return startMs;
  const d = new Date(startMs);
  const dir = days > 0 ? 1 : -1;
  let remaining = Math.abs(days);
  while (remaining > 0) {
    d.setDate(d.getDate() + dir);
    if (!isWeekend(d)) remaining--;
  }
  return d.getTime();
}

export function computeNextDueAt(
  anchorMs: number,
  cadenceDays: number,
  includeWeekends: boolean,
): number {
  return includeWeekends
    ? addCalendarDays(anchorMs, cadenceDays)
    : addWorkdays(anchorMs, cadenceDays);
}

export function cadenceLabel(cadenceDays: number, includeWeekends: boolean): string {
  const unit = includeWeekends
    ? cadenceDays === 1
      ? "day"
      : "days"
    : cadenceDays === 1
      ? "workday"
      : "workdays";
  return `every ${cadenceDays} ${unit}`;
}
