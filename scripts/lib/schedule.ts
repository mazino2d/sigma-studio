// When an episode goes live and when its comments are posted. All times are
// Vietnam time (UTC+7, no daylight saving).
//
// `schedule` in <id>.publish.yaml:
// - "now";
// - "19:30": the next such time of day at least MIN_AHEAD away;
// - "2026-12-20 19:30": that date and time, so videos can be released in a
//   batch ahead of time. It must be MIN_AHEAD to MAX_AHEAD away.
// Facebook needs scheduled Reels 10 minutes to 29 days ahead.
const VIETNAM_OFFSET_MS = 7 * 3_600_000;
const MIN_AHEAD_MS = 20 * 60_000;
const MAX_AHEAD_DAYS = 29;

const DATE_TIME = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/;
const vietnamDate = (text: string) => {
  const [, y, mo, d, h, mi] = text.match(DATE_TIME)!.map(Number) as number[];
  return new Date(Date.UTC(y!, mo! - 1, d!, h!, mi!) - VIETNAM_OFFSET_MS);
};

export const publishTime = (schedule: string, now = new Date()): Date | null => {
  if (schedule === "now") return null;
  if (DATE_TIME.test(schedule)) {
    const at = vietnamDate(schedule);
    const ahead = at.getTime() - now.getTime();
    if (ahead < MIN_AHEAD_MS) throw new Error(`schedule ${schedule} is less than ${MIN_AHEAD_MS / 60_000} minutes away`);
    if (ahead > MAX_AHEAD_DAYS * 86_400_000) throw new Error(`schedule ${schedule} is more than ${MAX_AHEAD_DAYS} days away (Facebook's limit)`);
    return at;
  }
  const [hours, minutes] = schedule.split(":").map(Number) as [number, number];
  const local = new Date(now.getTime() + VIETNAM_OFFSET_MS);
  let at = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), hours, minutes) - VIETNAM_OFFSET_MS;
  if (at - now.getTime() < MIN_AHEAD_MS) at += 86_400_000;
  return new Date(at);
};

// When a comment is due: `at` is "live" (when the post goes live), an offset
// from then ("+30m", "+2h", "+3d") or a date and time ("2026-12-22 20:00").
const UNIT_MS = { m: 60_000, h: 3_600_000, d: 86_400_000 } as const;
export const commentTime = (at: string, live: Date): Date => {
  if (at === "live") return live;
  const offset = at.match(/^\+(\d+)([mhd])$/);
  if (offset) return new Date(live.getTime() + Number(offset[1]) * UNIT_MS[offset[2] as keyof typeof UNIT_MS]);
  return vietnamDate(at);
};

// "19:30 06/12/2026" in Vietnam time, for logs and release notes.
export const vietnamTime = (date: Date) => {
  const local = new Date(date.getTime() + VIETNAM_OFFSET_MS);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())} ${pad(local.getUTCDate())}/${pad(local.getUTCMonth() + 1)}/${local.getUTCFullYear()}`;
};
