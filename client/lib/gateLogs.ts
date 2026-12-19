// lib/gateLogs.ts — everything the Gate activity page needs to talk to the server.
//
// THE CONTRACT (build this endpoint later):
//
//   GET /api/v1/admin/gate-logs?from=<ISO>&to=<ISO>&limit=30&cursor=<text>
//
//   from    start of the period, inclusive   (leave out for "all time")
//   to      end of the period, exclusive     (leave out for "all time")
//   limit   how many events to return
//   cursor  what the previous answer gave as `nextCursor` (leave out for the first page)
//
//   → { data: {
//         count:      total events in the period (not just this page),
//         entering:   how many of them are "IN",
//         leaving:    how many are "OUT",
//         events:     GateEventType[]   newest first,
//         nextCursor: string | null     null when there is nothing more
//   } }
//
// Until the endpoint exists, USE_MOCK returns made-up data in exactly this shape.

import { api } from "@/lib/api";

export const USE_MOCK = false; // set to false once the endpoint is ready
export const FIRST_YEAR = 2026; // earliest year offered in the year select
export const PAGE_SIZE = 30;

export interface GateEventType {
  id: string;
  type: string;        // "IN" (entered campus) or "OUT" (left campus)
  created_at: string;  // ISO date-time
  created_by: string | null;
  device: { name: string | null; model: string; serial_number: string };
  student: { name: string; student_id: string };
}

export interface GateLogsPage {
  count: number;
  entering: number;
  leaving: number;
  events: GateEventType[];
  nextCursor: string | null;
}

export interface Range { from: string; to: string }

/** Turns the year and month selects into exact start and end moments (in the admin's own time zone). */
export function rangeFor(year: string, month: string): Range | undefined {
  if (!year) return undefined; // all time
  const y = Number(year);
  const from = month === "" ? new Date(y, 0, 1) : new Date(y, Number(month), 1);
  const to = month === "" ? new Date(y + 1, 0, 1) : new Date(y, Number(month) + 1, 1);
  return { from: from.toISOString(), to: to.toISOString() };
}

export async function getGateLogs(args: { range?: Range; cursor?: string | null; token: string | null }): Promise<GateLogsPage> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 600)); // pretend the network is slow, so you can see the loaders
    return mockPage(args.range, args.cursor);
  }
  const res = await api<GateLogsPage>("/api/v1/admin/gate-logs", {
    token: args.token,
    query: { from: args.range?.from, to: args.range?.to, limit: PAGE_SIZE, cursor: args.cursor ?? undefined },
  });
  return res.data;
}

/* ---------------- fake data, same shape as the real endpoint ---------------- */

const MOCK = [
  { name: "ThinkPad E14", model: "LENOVO", serial_number: "PF3K81A2", student: { name: "Abel Tesfaye", student_id: "UGR/10231/16" } },
  { name: null, model: "HP", serial_number: "5CD2214XQ", student: { name: "Hana Girma", student_id: "UGR/10244/16" } }, // no name on purpose
  { name: "Dell Latitude", model: "DELL", serial_number: "7HT29B3", student: { name: "Dawit Alemu", student_id: "UGR/08812/15" } },
];

function mockPage(range?: Range, cursor?: string | null): GateLogsPage {
  const start = range ? new Date(range.from) : new Date(FIRST_YEAR, 0, 1);
  const end = Math.min(range ? new Date(range.to).getTime() : Infinity, Date.now());
  const all: GateEventType[] = [];

  for (let d = new Date(start); d.getTime() < end; d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 0 || d.getDay() === 6) continue; // no weekend activity
    MOCK.forEach((m, i) => {
      (["IN", "OUT"] as const).forEach((type) => {
        const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), type === "IN" ? 8 : 16, (type === "IN" ? 5 : 20) + i * 10);
        if (at.getTime() > end) return;
        all.push({
          id: `${at.getTime()}-${i}`,
          type,
          created_at: at.toISOString(),
          created_by: "Guard Admin",
          device: { name: m.name, model: m.model, serial_number: m.serial_number },
          student: m.student,
        });
      });
    });
  }

  all.sort((a, b) => b.created_at.localeCompare(a.created_at)); // newest first
  const offset = cursor ? Number(cursor) : 0;
  const entering = all.filter((e) => e.type === "IN").length;
  return {
    count: all.length,
    entering,
    leaving: all.length - entering,
    events: all.slice(offset, offset + PAGE_SIZE),
    nextCursor: offset + PAGE_SIZE < all.length ? String(offset + PAGE_SIZE) : null,
  };
}