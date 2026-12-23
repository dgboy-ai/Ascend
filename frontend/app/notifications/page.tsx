"use client";

/*
 * Notifications — real backend notifications (worker-scheduled reminders and
 * system notices). Tapping one marks it read; header badge counts unread.
 */

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import SubPage from "@/components/SubPage";
import {
  ApiError,
  getNotifications,
  markNotificationRead,
  readAllNotifications,
  type NotificationPayload,
} from "@/lib/api";

function kindTile(kind: string): { bg: string; glyph: string } {
  if (kind.includes("unstarted")) return { bg: "bg-[#e8f0fe] text-[#2456e6]", glyph: "▶" };
  if (kind.includes("unfinished")) return { bg: "bg-[#fff6e8] text-[#d97706]", glyph: "◷" };
  if (kind.includes("protection")) return { bg: "bg-[#dcf5e3] text-[#12805c]", glyph: "⛨" };
  if (kind.includes("recovery") || kind.includes("backlog")) return { bg: "bg-[#f1eafe] text-[#6d3df5]", glyph: "↺" };
  return { bg: "bg-[#eef2f7] text-slate-500", glyph: "●" };
}

export default function NotificationsPage() {
  const router = useRouter();
  const [rows, setRows] = useState<NotificationPayload[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await getNotifications(100);
      setRows(data.notifications);
      setUnread(data.unread_count);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError(err instanceof Error ? err.message : "Could not load notifications.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function openItem(note: NotificationPayload) {
    if (note.read_at) return;
    try {
      const updated = await markNotificationRead(note.id);
      setRows((rs) => rs.map((r) => (r.id === note.id ? updated : r)));
      setUnread((u) => Math.max(0, u - 1));
    } catch {
      /* keep list as-is */
    }
  }

  async function markAll() {
    try {
      await readAllNotifications();
      setRows((rs) => rs.map((r) => ({ ...r, read_at: r.read_at ?? new Date().toISOString() })));
      setUnread(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not mark all read.");
    }
  }

  return (
    <SubPage
      title="Notifications"
      subtitle={unread > 0 ? `${unread} unread` : "Reminders and important updates"}
    >
      {error ? (
        <p role="alert" className="mt-4 rounded-[14px] border-2 border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-semibold text-red-700">{error}</p>
      ) : null}

      {rows.some((r) => !r.read_at) ? (
        <button
          type="button"
          onClick={() => void markAll()}
          className="mt-4 min-h-[44px] rounded-[12px] border-2 border-slate-300 bg-white px-4 font-display text-[13px] font-extrabold text-slate-600 active:bg-slate-50"
        >
          Mark all read
        </button>
      ) : null}

      <div className="mt-4 space-y-3">
        {loading ? (
          <p className="py-8 text-center font-display text-[13px] font-extrabold uppercase tracking-[0.08em] text-slate-400">Loading…</p>
        ) : rows.length === 0 ? (
          <div className="rounded-[20px] border-2 border-dashed border-slate-300 bg-white/70 px-5 py-10 text-center">
            <p className="font-display text-[16px] font-extrabold text-[#102243]">All clear</p>
            <p className="mt-1 text-[13px] font-medium text-slate-500">
              Reminders appear here when a mission is unstarted or unfinished (quiet hours and protection respected).
            </p>
          </div>
        ) : (
          rows.map((note) => {
            const tile = kindTile(note.kind);
            const unreadRow = !note.read_at;
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => void openItem(note)}
                className={`flex w-full items-start gap-3 rounded-[18px] border-2 px-4 py-3.5 text-left shadow-[0_4px_14px_rgba(15,23,42,0.05)] ${
                  unreadRow ? "border-[#c7dbff] bg-[#f5f9ff]" : "border-slate-200 bg-white"
                }`}
              >
                <span aria-hidden className={`grid h-10 w-10 shrink-0 place-items-center rounded-[12px] text-[16px] font-extrabold ${tile.bg}`}>
                  {tile.glyph}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-display text-[14.5px] font-extrabold text-[#102243]">{note.title || note.kind}</span>
                    {unreadRow ? <span aria-label="Unread" className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#2456e6]" /> : null}
                  </span>
                  {note.body ? (
                    <span className="mt-0.5 block break-words text-[13px] font-medium leading-relaxed text-slate-500">{note.body}</span>
                  ) : null}
                  <span className="mt-1 block text-[11px] font-semibold text-slate-400">
                    {note.operational_date}
                    {note.state ? ` · ${note.state}` : ""}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </SubPage>
  );
}
