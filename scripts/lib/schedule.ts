// When an episode goes live. `schedule` in <id>.publish.yaml is "now" or a
// time of day in Vietnam (UTC+7, no daylight saving), "19:30" by default: the
// next such time that is at least MIN_AHEAD away. Facebook needs scheduled
// posts at least 10 minutes ahead.
const VIETNAM_OFFSET_MS = 7 * 3_600_000;
const MIN_AHEAD_MS = 20 * 60_000;

export const publishTime = (schedule: string, now = new Date()): Date | null => {
  if (schedule === "now") return null;
  const [hours, minutes] = schedule.split(":").map(Number) as [number, number];
  const local = new Date(now.getTime() + VIETNAM_OFFSET_MS);
  let at = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), hours, minutes) - VIETNAM_OFFSET_MS;
  if (at - now.getTime() < MIN_AHEAD_MS) at += 86_400_000;
  return new Date(at);
};

// "19:30 06/12" in Vietnam time, for logs and release notes.
export const vietnamTime = (date: Date) => {
  const local = new Date(date.getTime() + VIETNAM_OFFSET_MS);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())} ${pad(local.getUTCDate())}/${pad(local.getUTCMonth() + 1)}`;
};
