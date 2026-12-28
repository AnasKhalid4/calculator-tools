// Release-aware freshness for time-sensitive sources listed in data/source-schedule.json.
// A snapshot is stale once its publisher's next scheduled release date has arrived, even if the
// snapshot is young; the age limit is a second, independent rule. Shared by
// scripts/check-source-freshness.mjs and the jobs GitHub runs (refresh-prices, monday-reply).

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86400000;

/** Today's calendar date in a time zone, as YYYY-MM-DD. */
export function todayIn(timeZone, now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function daysBetween(from, to) {
  return Math.floor((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / DAY_MS);
}

/**
 * Evaluate one schedule entry against its snapshot.
 * status: "fresh" | "newer-release-due" | "too-old" | "unscheduled" | "invalid".
 * @returns {{ id: string, name?: string, ok: boolean, status: string, message: string,
 *   period?: string, released?: string, nextRelease?: string | null, ageDays?: number }}
 */
export function evaluateSource(entry, snapshot, today) {
  const base = { id: entry.id, name: entry.name };
  const period = snapshot?.[entry.periodField];
  const released = snapshot?.[entry.releasedField];
  if (!ISO_DATE.test(today)) throw new Error("today must be YYYY-MM-DD");
  if (typeof period !== "string" || !ISO_DATE.test(released ?? ""))
    return {
      ...base,
      ok: false,
      status: "invalid",
      message: `${entry.name}: snapshot is missing ${entry.periodField} or a YYYY-MM-DD ${entry.releasedField}.`,
    };
  const ageDays = daysBetween(released, today);
  const nextRelease = entry.nextReleaseField
    ? snapshot[entry.nextReleaseField]
    : entry.nextReleaseByPeriod?.[period]?.nextRelease;
  const result = { ...base, period, released, nextRelease: nextRelease ?? null, ageDays };
  if (ageDays < 0)
    return {
      ...result,
      ok: false,
      status: "invalid",
      message: `${entry.name}: release date ${released} is after today (${today}).`,
    };
  if (!ISO_DATE.test(nextRelease ?? ""))
    return {
      ...result,
      ok: false,
      status: "unscheduled",
      message: `${entry.name}: no next-release date recorded for period ${period}. Read it from ${entry.scheduleSource} and record it in data/source-schedule.json.`,
    };
  if (today >= nextRelease)
    return {
      ...result,
      ok: false,
      status: "newer-release-due",
      message: `${entry.name}: period ${period} (released ${released}) is out of date. The publisher scheduled the next release for ${nextRelease}; refresh the snapshot, its registry entry and any defaults that quote it.`,
    };
  if (entry.maxAgeDays && ageDays > entry.maxAgeDays)
    return {
      ...result,
      ok: false,
      status: "too-old",
      message: `${entry.name}: released ${released}, ${ageDays} days ago, beyond the ${entry.maxAgeDays}-day limit.`,
    };
  return {
    ...result,
    ok: true,
    status: "fresh",
    message: `${entry.name}: period ${period}, released ${released} (${ageDays} days ago); next release ${nextRelease}.`,
  };
}

/**
 * Evaluate schedule entries. readText(path) returns a file's text relative to the repository
 * root, so callers can read the working tree or another branch. ids limits the entries checked.
 * @param {{ readText: (path: string) => Promise<string>, today?: string, ids?: string[] }} options
 */
export async function evaluateSchedule({ readText, today, ids }) {
  const schedule = JSON.parse(await readText("data/source-schedule.json"));
  const day = today ?? todayIn(schedule.timeZone);
  const entries = ids ? schedule.sources.filter((s) => ids.includes(s.id)) : schedule.sources;
  const missing = ids ? ids.filter((id) => !schedule.sources.some((s) => s.id === id)) : [];
  const results = [];
  for (const entry of entries) {
    const snapshot = JSON.parse(await readText(entry.file));
    const result = evaluateSource(entry, snapshot, day);
    if (
      entry.mirror &&
      JSON.stringify(JSON.parse(await readText(entry.mirror))) !== JSON.stringify(snapshot)
    )
      Object.assign(result, {
        ok: false,
        status: "invalid",
        message: `${entry.name}: ${entry.file} and ${entry.mirror} differ.`,
      });
    results.push(result);
  }
  for (const id of missing)
    results.push({
      id,
      ok: false,
      status: "invalid",
      message: `${id}: not listed in data/source-schedule.json.`,
    });
  return { today: day, results, ok: results.every((r) => r.ok) };
}
