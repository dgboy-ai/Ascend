"use client";

/*
 * Notifications — real backend notifications (worker-scheduled reminders and
 * system notices). Tapping one marks it read; header badge counts unread.
 */

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import SubPage from "@/components/SubPage";
import { SkeletonRows } from "@/components/LoadingSkeleton";
import { ErrorStateSection, errorInfo, type ErrorInfo } from "@/components/ErrorState";
import {
  ApiError,
  getNotifications,
  markNotificationRead,
  readAllNotifications,
  type NotificationPayload,
} from "@/lib/api";

type NotifCategory = "critical" | "warning" | "reminder" | "win" | "info";

function categoryFor(kind: string): NotifCategory {
  const k = typeof kind === "string" ? kind : "";
  if (k.includes("streak")) return "critical";
  if (k.includes("unfinished") || k.includes("dsa_pending")) return "warning";
  if (k.includes("fully_fulfilled") || k.includes("fulfilled")) return "win";
  if (k.includes("protection") || k.includes("new_year")) return "info";
  return "reminder";
}

const CATEGORY_STYLE: Record<NotifCategory, { chip: string; label: string; border: string }> = {
  critical: {
    chip: "border-red-300 bg-red-50 text-red-700",
    label: "Critical",
    border: "border-red-300 shadow-[0_0_18px_rgba(244,63,94,0.35)]",
  },
  warning: {
    chip: "border-amber-300 bg-amber-50 text-amber-700",
    label: "Warning",
    border: "border-amber-300",
  },
  reminder: {
    chip: "border-[#c7dbfc] bg-[#e8f0fe] text-[#2456e6]",
    label: "Reminder",
    border: "",
  },
  win: {
    chip: "border-emerald-300 bg-emerald-50 text-emerald-700",
    label: "Win",
    border: "border-emerald-300",
  },
  info: {
    chip: "border-violet-200 bg-violet-50 text-violet-700",
    label: "Info",
    border: "border-violet-200",
  },
};

function istTimeLabel(iso: string | null): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

function kindTile(kind: string): { bg: string; glyph: string } {
  const k = typeof kind === "string" ? kind : "";
  if (k.includes("unstarted")) return { bg: "bg-[#e8f0fe] text-[#2456e6]", glyph: "▶" };
  if (k.includes("new_year")) return { bg: "bg-[#fff3d6] text-[#b7791f]", glyph: "🎆" };
  if (k.includes("week_review")) return { bg: "bg-[#e6f4ff] text-[#0b7ea4]", glyph: "📊" };
  if (k.includes("dsa")) return { bg: "bg-[#ffe8e8] text-[#d92d20]", glyph: "🎯" };
  if (k.includes("streak")) return { bg: "bg-[#fff1e0] text-[#e86a10]", glyph: "🔥" };
  if (k.includes("unfinished")) return { bg: "bg-[#fff6e8] text-[#d97706]", glyph: "◷" };
  if (k.includes("next_day")) return { bg: "bg-[#e6f4ff] text-[#0b7ea4]", glyph: "🌅" };
  if (k.includes("fully_fulfilled") || k.includes("fulfilled")) return { bg: "bg-[#dcf5e3] text-[#12805c]", glyph: "✓" };
  if (k.includes("protection")) return { bg: "bg-[#dcf5e3] text-[#12805c]", glyph: "⛨" };
  if (k.includes("recovery") || k.includes("backlog")) return { bg: "bg-[#f1eafe] text-[#6d3df5]", glyph: "↺" };
  return { bg: "bg-[#eef2f7] text-slate-500", glyph: "●" };
}

export default function NotificationsPage() {
  const router = useRouter();
  const [rows, setRows] = useState<NotificationPayload[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<ErrorInfo | null>(null);
  const [failedNote, setFailedNote] = useState<NotificationPayload | null>(null);
  const [busyMarkAll, setBusyMarkAll] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getNotifications(100);
      setRows(Array.isArray(data.notifications) ? data.notifications : []);
      setUnread(typeof data.unread_count === "number" ? data.unread_count : 0);
      setError(null);
      setLoadError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else {
        const info = errorInfo(err, "Could not load notifications.");
        setError(info.message);
        setLoadError(info);
      }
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
      setFailedNote(null);
      setError(null);
    } catch (err) {
      setFailedNote(note);
      setError(errorInfo(err, "Couldn’t mark this notification read.").message);
    }
  }

  async function markAll() {
    if (busyMarkAll) return;
    setBusyMarkAll(true);
    try {
      await readAllNotifications();
      setRows((rs) => rs.map((r) => ({ ...r, read_at: r.read_at ?? new Date().toISOString() })));
      setUnread(0);
      setError(null);
    } catch (err) {
      setError(errorInfo(err, "Could not mark all read.").message);
    } finally {
      setBusyMarkAll(false);
    }
  }

  return (
    <SubPage
      title="Notifications"
      subtitle={unread > 0 ? `${unread} unread` : "Reminders and important updates"}
    >
      {error ? (
        <p role="alert" className="mt-4 rounded-[14px] border-2 border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-semibold text-red-700">
          {error}
          {failedNote ? (
            <button
              type="button"
              onClick={() => void openItem(failedNote)}
              className="ml-2 font-display font-extrabold text-[#2456e6] underline underline-offset-2"
            >
              Retry
            </button>
          ) : null}
        </p>
      ) : null}

      {rows.some((r) => !r.read_at) ? (
        <button
          type="button"
          disabled={busyMarkAll}
          onClick={() => void markAll()}
          className="mt-4 min-h-[44px] rounded-[12px] border-2 border-slate-300 bg-white px-4 font-display text-[13px] font-extrabold text-slate-600 active:bg-slate-50 disabled:opacity-60"
        >
          {busyMarkAll ? "Marking…" : "Mark all read"}
        </button>
      ) : null}

      <div className="mt-4 space-y-3">
        {loading ? (
          <SkeletonRows count={3} />
        ) : loadError && rows.length === 0 ? (
          <ErrorStateSection
            info={loadError}
            title="Notifications couldn’t load"
            body="Your notifications couldn’t be loaded, so this list is paused rather than showing a misleading “All clear”."
            onRetry={() => {
              setLoading(true);
              setLoadError(null);
              void load();
            }}
          />
        ) : rows.length === 0 ? (
          <div className="rounded-[20px] border-2 border-dashed border-slate-300 bg-white/70 px-5 py-10 text-center">
            <p className="font-display text-[16px] font-extrabold text-[#102243]">All clear</p>
            <p className="mt-1 text-[13px] font-medium text-slate-500">
              Reminders appear through the day — 09:00 start, 17:00 DSA check, 20:00 unfinished, 21:00 tomorrow heads-up, 21:45 streak risk, Sunday week review — plus the Jan 1 resolution notice, fully-fulfilled wins and protection notices (quiet hours and protection respected).
            </p>
          </div>
        ) : (
          rows.map((note) => {
            const tile = kindTile(note.kind);
            const category = categoryFor(note.kind);
            const cat = CATEGORY_STYLE[category];
            const unreadRow = !note.read_at;
            const when = istTimeLabel(note.delivered_at ?? note.scheduled_for);
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => void openItem(note)}
                className={`flex w-full items-start gap-3 rounded-[18px] border-2 px-4 py-3.5 text-left shadow-[0_4px_14px_rgba(15,23,42,0.05)] ${
                  category === "critical"
                    ? `border-red-300 bg-red-50/60 shadow-[0_0_18px_rgba(244,63,94,0.35)]`
                    : unreadRow
                      ? `bg-[#f5f9ff] ${cat.border || "border-[#c7dbff]"}`
                      : `bg-white ${cat.border || "border-slate-200"}`
                }`}
              >
                <span aria-hidden className={`grid h-10 w-10 shrink-0 place-items-center rounded-[12px] text-[16px] font-extrabold ${tile.bg}`}>
                  {tile.glyph}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="font-display text-[14.5px] font-extrabold text-[#102243]">{note.title || note.kind}</span>
                    <span className={`inline-block rounded-full border px-1.5 py-[1px] text-[9.5px] font-extrabold uppercase tracking-wide ${cat.chip}`}>
                      {cat.label}
                    </span>
                    {unreadRow ? (
                      <span
                        aria-label="Unread"
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${category === "critical" ? "animate-pulse bg-red-500" : "bg-[#2456e6]"}`}
                      />
                    ) : null}
                  </span>
                  {note.body ? (
                    <span className="mt-0.5 block break-words text-[13px] font-medium leading-relaxed text-slate-500">{note.body}</span>
                  ) : null}
                  <span className="mt-1 block text-[11px] font-semibold text-slate-400">
                    {note.operational_date}
                    {when ? ` · ${when}` : ""}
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
