"use client";

/*
 * Page 3 — Monitor. Fully wired to backend read models:
 * /metrics/overview (streaks), /history/missions, /reports,
 * /reconciliation/pending, /protection/history, /backlog.
 * Definitions: docs/METRICS.md. Rules: docs/RULEBOOK.md (accountability, protection).
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import BottomNav from "@/components/BottomNav";
import SiteHeader from "@/components/SiteHeader";
import { ErrorStateSection, errorInfo, type ErrorInfo } from "@/components/ErrorState";
import { useIstNow } from "@/components/IstClock";
import { InlineLoader, SkeletonRows } from "@/components/LoadingSkeleton";
import {
  ApiError,
  getBacklog,
  getCommit45Progress,
  getMetricsOverview,
  getUserSettings,
  getMissionHistory,
  getPendingReconciliation,
  getProtectionHistory,
  getReport,
  getReports,
  type BacklogItemPayload,
  type Commit45Progress,
  type MetricsOverview,
  type MissionHistoryItem,
  type PendingMission,
  type ProtectionPayload,
} from "@/lib/api";

type TabId = "overview" | "activity" | "discipline";
type ReportView = {
  outcome: string;
  elapsed_minutes: number;
  planned_total_minutes?: number | null;
  extraWork?: string;
  assignments: {
    campaign_slug: string;
    campaign_title?: string;
    status: string;
    attempts: number;
    failed_attempts?: number;
    planned_minutes?: number | null;
    focus_started_at?: string | null;
    validated_at?: string | null;
    effort_minutes?: number | null;
    effort_source?: string | null;
    effort_status?: string;
  }[];
};

function episodeLabel(trigger: string): string {
  return (
    ({ warning: "Warning", accountability: "Accountability", checkpoint_recovery: "Checkpoint Recovery" } as Record<string, string>)[
      trigger
    ] ?? trigger.replace(/_/g, " ")
  );
}

function episodeLine(
  ep: { trigger_type: string; required_consecutive_fully_fulfilled: number | null },
  streak: number
): string {
  const req = ep.required_consecutive_fully_fulfilled ?? 0;
  const progress = Math.min(streak, req);
  const remaining = Math.max(0, req - progress);
  const tail =
    remaining === 0
      ? "done!"
      : remaining === 1
        ? "finish fully today to turn it off."
        : `${remaining} more fully-finished days to turn it off (today counts).`;
  return `${episodeLabel(ep.trigger_type)}: ${progress} of ${req} clean day${req === 1 ? "" : "s"} done. ${tail}`;
}

function istDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}
function addDaysKey(key: string, delta: number): string {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}
function prettyDate(key: string): string {
  return new Date(`${key}T12:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}
function minutesLabel(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}
function outcomeLabel(mission: MissionHistoryItem): string {
  if (mission.covered_by_protection) return "Protected";
  if (mission.state !== "finished") return mission.state === "in_progress" ? "In progress" : "Not started";
  switch (mission.outcome) {
    case "fully_fulfilled": return "Fully fulfilled";
    case "partially_fulfilled": return "Partially fulfilled";
    case "zero_validated": return "Zero validated";
    default: return "Finished";
  }
}
function outcomeClasses(mission: MissionHistoryItem): string {
  if (mission.covered_by_protection) return "bg-[#dcf5e3] text-[#12805c]";
  if (mission.outcome === "fully_fulfilled") return "bg-[#dcf5e3] text-[#12805c]";
  if (mission.outcome === "partially_fulfilled") return "bg-[#e8f0fe] text-[#2456e6]";
  if (mission.outcome === "zero_validated") return "bg-[#fff1e0] text-[#b45309]";
  return "bg-[#eef2f7] text-slate-500";
}

function outcomeRingClasses(mission: MissionHistoryItem): string {
  if (mission.covered_by_protection || mission.outcome === "fully_fulfilled") {
    return "bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 shadow-[0_6px_18px_rgba(16,185,129,0.12)]";
  }
  if (mission.outcome === "partially_fulfilled") {
    return "bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-300 shadow-[0_6px_18px_rgba(36,86,230,0.10)]";
  }
  if (mission.outcome === "zero_validated") {
    return "bg-gradient-to-r from-amber-400 via-orange-300 to-rose-300 shadow-[0_6px_18px_rgba(245,158,11,0.12)]";
  }
  return "bg-gradient-to-r from-slate-300 via-slate-200 to-slate-300 shadow-[0_4px_12px_rgba(15,23,42,0.05)]";
}

const cardCls = "rounded-[20px] border-2 border-slate-200 bg-white p-4 shadow-[0_4px_14px_rgba(15,23,42,0.05)]";

export default function MonitorPage() {
  const router = useRouter();
  const now = useIstNow(30000);
  const [tab, setTab] = useState<TabId>("overview");
  const [showAllMissions, setShowAllMissions] = useState(false);
  const [showAllReports, setShowAllReports] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<MetricsOverview | null>(null);
  const [missions, setMissions] = useState<MissionHistoryItem[]>([]);
  const [reports, setReports] = useState<{ id: string; outcome: string; elapsed_minutes: number; generated_at: string; payload: Record<string, unknown> }[]>([]);
  const [pending, setPending] = useState<PendingMission[]>([]);
  const [protections, setProtections] = useState<ProtectionPayload[]>([]);
  const [backlog, setBacklog] = useState<BacklogItemPayload[]>([]);
  const [sectionErrors, setSectionErrors] = useState<Partial<Record<"metrics" | "missions" | "reports" | "pending" | "protections" | "backlog", ErrorInfo>>>({});
  const [commit45M, setCommit45M] = useState<Commit45Progress | null>(null);
  const [resolutionTextM, setResolutionTextM] = useState("");
  const [dsaTaskNumM, setDsaTaskNumM] = useState<number | null>(null);
  const [infoModal, setInfoModal] = useState<"commitment" | "communication" | "protection" | null>(null);
  const [reportModal, setReportModal] = useState<ReportView | null>(null);

  const load = useCallback(async () => {
    setError(null);
    const names = ["metrics", "missions", "reports", "pending", "protections", "backlog"] as const;
    const results = await Promise.allSettled([
      getMetricsOverview(),
      getMissionHistory(90),
      getReports(90),
      getPendingReconciliation(),
      getProtectionHistory(30),
      getBacklog("outstanding", 50),
    ]);
    const [m, hist, reps, pend, prot, back] = results;
    if (m.status === "fulfilled") setMetrics(m.value);
    if (hist.status === "fulfilled") setMissions(Array.isArray(hist.value.missions) ? hist.value.missions : []);
    if (reps.status === "fulfilled") setReports(Array.isArray(reps.value.reports) ? reps.value.reports : []);
    if (pend.status === "fulfilled") setPending(Array.isArray(pend.value.pending) ? pend.value.pending : []);
    if (prot.status === "fulfilled") setProtections(Array.isArray(prot.value.history) ? prot.value.history : []);
    if (back.status === "fulfilled") setBacklog(Array.isArray(back.value.backlog) ? back.value.backlog : []);
    const errs: Partial<Record<(typeof names)[number], ErrorInfo>> = {};
    results.forEach((r, i) => {
      if (r.status === "rejected") errs[names[i]] = errorInfo(r.reason, "Some Monitor data could not load.");
    });
    const [c45, sett] = await Promise.allSettled([getCommit45Progress(), getUserSettings()]);
    if (c45.status === "fulfilled") setCommit45M(c45.value);
    if (sett.status === "fulfilled") {
      setResolutionTextM(sett.value.resolution_text ?? "");
      setDsaTaskNumM(sett.value.dsa_current_task_num ?? null);
    }
    setSectionErrors(errs);
    if (results.some((r) => r.status === "rejected" && r.reason instanceof ApiError && r.reason.status === 401)) {
      router.replace("/login");
    }
    setLoading(false);
  }, [router]);

  function retryLoad() {
    setLoading(true);
    setSectionErrors({});
    setError(null);
    void load();
  }

  useEffect(() => {
    void load();
  }, [load]);

  const todayKey = now ? istDateKey(now) : null;
  const protectedDates = useMemo(() => {
    const set = new Set<string>();
    for (const p of protections) for (const d of p.covered_dates ?? []) set.add(d);
    return set;
  }, [protections]);
  const missionByDate = useMemo(() => {
    const map = new Map<string, MissionHistoryItem>();
    for (const m of missions) map.set(m.operational_date, m);
    return map;
  }, [missions]);
  const last7 = useMemo(() => {
    if (!todayKey) return [];
    return Array.from({ length: 7 }, (_, i) => {
      const key = addDaysKey(todayKey, i - 6);
      return { key, mission: missionByDate.get(key) };
    });
  }, [todayKey, missionByDate]);

  async function openReport(reportId: string | null, payloadReport?: { outcome: string; elapsed_minutes: number; payload: Record<string, unknown> }) {
    try {
      const data = payloadReport ?? (reportId ? (await getReport(reportId) as { outcome: string; elapsed_minutes: number; payload: Record<string, unknown> }) : null);
      if (!data) return;
      const p = data.payload as {
        assignments?: ReportView["assignments"];
        outcome?: string;
        elapsed_minutes_actual?: number;
        planned_total_minutes?: number;
        extra_work_status?: string;
      };
      setReportModal({
        outcome: p.outcome ?? data.outcome ?? "—",
        elapsed_minutes: p.elapsed_minutes_actual ?? data.elapsed_minutes,
        planned_total_minutes: p.planned_total_minutes ?? null,
        extraWork: p.extra_work_status,
        assignments: p.assignments ?? [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load report.");
    }
  }

  const season = metrics?.season ?? null;
  const plannedDays = season?.planned_eligible_days ?? null;
  const seasonProgress = plannedDays && metrics ? Math.min(1, metrics.season_day / plannedDays) : null;
  const dsaRemainingM = dsaTaskNumM != null ? Math.max(0, 201 - dsaTaskNumM) : null;
  const daysToMar31M = (() => {
    if (!todayKey || todayKey > "2027-03-31") return null;
    let dsaDays = 0;
    const end = Date.UTC(2027, 2, 31);
    for (let t = Date.parse(`${todayKey}T00:00:00Z`); t <= end; t += 86400000) {
      if (new Date(t).getUTCDay() !== 0) dsaDays += 1;
    }
    const days = Math.ceil((end - Date.parse(`${todayKey}T00:00:00Z`)) / 86400000);
    return { days, dsaDays };
  })();
  const failedSectionNames = Object.keys(sectionErrors);
  const firstSectionError = failedSectionNames.length > 0 ? sectionErrors[failedSectionNames[0] as keyof typeof sectionErrors] : undefined;

  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <div className="ascend-bg-pattern relative flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        <SiteHeader />
        <main className="flex-1 px-5 pb-32">
          <div className="mt-5 flex items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-[24px] font-extrabold leading-tight tracking-[-0.01em] text-[#0b1b3a]">Monitor</h1>
              <p className="mt-0.5 text-[12.5px] font-medium text-slate-500">
                {todayKey ? prettyDate(todayKey) : ""} · your real record, from the server
              </p>
            </div>
            {season ? (
              <span className="day-pill-glow inline-flex shrink-0 items-center rounded-full bg-gradient-to-r from-[#2f6fed] to-[#7c4dff] px-3 py-[3px] font-display text-[12px] font-extrabold tracking-wide text-white ring-1 ring-white/60">
                Day {metrics?.season_day ?? 0}
              </span>
            ) : null}
          </div>

          {error ? (
            <p role="alert" className="mt-4 rounded-[14px] border-2 border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-semibold text-red-700">{error}</p>
          ) : null}

          {!loading && firstSectionError ? (
            <div className="mt-4">
              <ErrorStateSection
                info={firstSectionError}
                title="Some sections couldn’t load"
                body={`Couldn’t load: ${failedSectionNames.join(", ")}. Sections below show only data that did load — failures are marked where they happen.`}
                onRetry={retryLoad}
              />
            </div>
          ) : null}

          <div className="mt-4 grid grid-cols-3 gap-1 rounded-[15px] border-2 border-slate-200 bg-[#eef2f7] p-1" role="tablist" aria-label="Monitor sections">
            {(["overview", "activity", "discipline"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`min-h-[42px] rounded-[11px] font-display text-[13.5px] font-extrabold capitalize transition ${
                  tab === t ? "bg-gradient-to-r from-[#2f6fed] to-[#2456e6] text-white shadow" : "text-slate-600"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="mt-4">
              <InlineLoader label="Loading monitor" />
            </div>
          ) : tab === "overview" ? (
            <>
              <div className="mt-4 rounded-[22px] bg-gradient-to-r from-blue-400 via-indigo-300 to-violet-300 p-[1.5px] shadow-[0_8px_24px_rgba(36,86,230,0.12)]">
              <section className="rounded-[20.5px] bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#2456e6]">
                      {season?.status === "completed" ? "Last season" : season?.status === "draft" ? "Next season draft" : "Active season"}
                    </p>
                    <p className="mt-1 truncate font-display text-[17px] font-extrabold text-[#102243]">
                      {sectionErrors.metrics ? "Season couldn’t load" : (season?.name ?? "No season yet")}
                    </p>
                    <p style={{ fontFamily: "var(--font-mono-task), monospace" }} className="mt-0.5 text-[12px] font-semibold text-slate-500">
                      {season
                        ? `${season.activation_date ?? "Starts when you accept"}${season.original_end_date ? ` → ${season.original_end_date}` : plannedDays ? ` · ${plannedDays} eligible days planned` : " · dates not finalized"}`
                        : sectionErrors.metrics
                          ? "Season data failed to load. Retry above."
                          : "Accept a season in onboarding to begin."}
                    </p>
                  </div>
                  {!season && !sectionErrors.metrics ? (
                    <Link href="/onboarding" className="shrink-0 rounded-[11px] bg-[#2456e6] px-3.5 py-2.5 font-display text-[12.5px] font-extrabold text-white">Start</Link>
                  ) : null}
                </div>
                {seasonProgress !== null ? (
                  <div className="mt-3 h-[10px] overflow-hidden rounded-full border border-slate-200 bg-[#dfe8f5]" role="progressbar" aria-valuenow={Math.round(seasonProgress * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full rounded-full bg-gradient-to-r from-[#2f6fed] to-[#6d7cff] transition-all duration-500" style={{ width: `${seasonProgress * 100}%` }} />
                  </div>
                ) : null}
              </section>
              </div>

              {(pending.length > 0 || (metrics?.active_episodes.length ?? 0) > 0) ? (
                <div className="mt-3 rounded-[22px] bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-300 p-[1.5px] shadow-[0_8px_22px_rgba(245,158,11,0.14)]">
                <section className="rounded-[20.5px] bg-white p-4">
                  <p className="font-display text-[14.5px] font-extrabold text-amber-900">Attention needed</p>
                  {pending.length > 0 ? (
                    <p className="mt-1 text-[13px] font-medium leading-relaxed text-amber-800">
                      {pending.length} past mission{pending.length === 1 ? "" : "s"} still need{pending.length === 1 ? "s" : ""} reconciliation before the next Start.
                      {" "}<Link href="/" className="font-extrabold text-[#2456e6] underline underline-offset-2">Open Today</Link>
                    </p>
                  ) : null}
                  {(metrics?.active_episodes ?? []).map((ep) => (
                    <p key={ep.id} className="mt-1 text-[13px] font-medium text-amber-800">
                      ⚠️ {episodeLine(ep, metrics?.commitment_streak?.current ?? 0)}
                    </p>
                  ))}
                </section>
                </div>
              ) : null}

              <div className="mt-3 grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setInfoModal("commitment")} className="rounded-[20px] bg-gradient-to-r from-orange-400 via-amber-300 to-yellow-300 p-[1.5px] text-left shadow-[0_8px_22px_rgba(234,88,12,0.14)] active:scale-[0.98]">
                  <div className="h-full rounded-[18.5px] bg-white p-4">
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.09em] text-[#ea580c]">Commitment streak</span>
                    <span style={{ fontFamily: "var(--font-mono-task), monospace" }} className="mt-1 block text-[28px] font-extrabold leading-none tabular-nums text-[#102243]">{sectionErrors.metrics ? "—" : (metrics?.commitment_streak?.current ?? 0)}</span>
                    <span className="mt-1 block text-[11.5px] font-semibold text-slate-500">
                      days{metrics?.commitment_streak?.last_date ? ` · last ${metrics.commitment_streak.last_date}` : ""}
                    </span>
                  </div>
                </button>
                <button type="button" onClick={() => setInfoModal("communication")} className="rounded-[20px] bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 p-[1.5px] text-left shadow-[0_8px_22px_rgba(16,185,129,0.14)] active:scale-[0.98]">
                  <div className="h-full rounded-[18.5px] bg-white p-4">
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.09em] text-[#12805c]">Communication streak</span>
                    <span style={{ fontFamily: "var(--font-mono-task), monospace" }} className="mt-1 block text-[28px] font-extrabold leading-none tabular-nums text-[#102243]">{sectionErrors.metrics ? "—" : (metrics?.communication_streak?.current ?? 0)}</span>
                    <span className="mt-1 block text-[11.5px] font-semibold text-slate-500">
                      days{metrics?.communication_streak?.last_date ? ` · last ${metrics.communication_streak.last_date}` : ""}
                    </span>
                  </div>
                </button>
              </div>

              {metrics?.showup_year ? (
                <div className="mt-3 rounded-[22px] bg-gradient-to-r from-violet-400 via-purple-300 to-fuchsia-300 p-[1.5px] shadow-[0_8px_22px_rgba(139,92,246,0.14)]">
                <section className="rounded-[20.5px] bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-[15px] font-extrabold text-violet-900">
                      🎆 {metrics.showup_year.year} Resolution
                    </h2>
                    <span style={{ fontFamily: "var(--font-mono-task), monospace" }} className="shrink-0 text-[14px] font-extrabold tabular-nums text-violet-800">
                      {metrics.showup_year.count}
                      <span className="text-[11.5px] font-bold text-slate-500">/{metrics.showup_year.goal} days</span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] font-semibold leading-relaxed text-slate-700">
                    {resolutionTextM.trim() ? (
                      resolutionTextM
                    ) : (
                      <>
                        Not written yet.{" "}
                        <Link href="/settings" className="font-extrabold text-[#2456e6] underline underline-offset-2">
                          Add it in Settings
                        </Link>
                        . One honest line is enough.
                      </>
                    )}
                  </p>
                  <div className="mt-2.5 h-[10px] overflow-hidden rounded-full border border-violet-200 bg-white" role="progressbar" aria-valuenow={metrics.showup_year.count} aria-valuemin={0} aria-valuemax={metrics.showup_year.goal} aria-label="Days shown up this year">
                    <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400 transition-all duration-500" style={{ width: `${Math.min(100, (metrics.showup_year.count / metrics.showup_year.goal) * 100)}%` }} />
                  </div>
                  {dsaRemainingM != null && daysToMar31M ? (
                    <p className="mt-2 text-[12px] font-semibold text-slate-500">
                      🏁 {daysToMar31M.days} days to Mar 31 · {dsaRemainingM} DSA tasks left · pace ~
                      {daysToMar31M.dsaDays > 0 ? (dsaRemainingM / daysToMar31M.dsaDays).toFixed(1) : "0"}/day
                    </p>
                  ) : null}
                </section>
                </div>
              ) : null}

              {commit45M && (commit45M.total_done > 0 || (todayKey != null && todayKey >= commit45M.start && todayKey <= commit45M.end)) ? (
                <div className="mt-3 rounded-[22px] bg-gradient-to-r from-orange-400 via-rose-300 to-amber-300 p-[1.5px] shadow-[0_8px_22px_rgba(249,115,22,0.14)]">
                <section className="rounded-[20.5px] bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-[15px] font-extrabold text-orange-900">🏃 Commit45 progress</h2>
                    <span style={{ fontFamily: "var(--font-mono-task), monospace" }} className="shrink-0 text-[14px] font-extrabold tabular-nums text-orange-800">
                      {commit45M.total_done}
                      <span className="text-[11.5px] font-bold text-slate-500">/{commit45M.total_goal} done</span>
                    </span>
                  </div>
                  <div className="mt-2.5 h-[10px] overflow-hidden rounded-full border border-orange-200 bg-white" role="progressbar" aria-valuenow={commit45M.total_done} aria-valuemin={0} aria-valuemax={commit45M.total_goal} aria-label="Commit45 problems done">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#2f6fed] to-[#6d7cff] transition-all duration-500" style={{ width: `${Math.min(100, (commit45M.total_done / commit45M.total_goal) * 100)}%` }} />
                  </div>
                  <p className="mt-2 text-[12.5px] font-semibold text-slate-600">
                    ✓ myself {commit45M.solved_self} · ↺ learned {commit45M.learned} · {commit45M.start} to {commit45M.end}
                  </p>
                  {commit45M.days.slice(-5).reverse().map((d) => (
                    <p key={d.day} className="mt-1 text-[12px] font-medium text-slate-500">
                      {prettyDate(d.day)}: ✓ {d.self_count} · ↺ {d.learned_count}
                    </p>
                  ))}
                  <p className="mt-2 text-[11.5px] font-medium text-slate-500">
                    Tick daily from Today after solving on TUF.
                  </p>
                </section>
                </div>
              ) : null}

              <div className="mt-3 rounded-[22px] bg-gradient-to-r from-blue-400 via-teal-300 to-emerald-300 p-[1.5px] shadow-[0_8px_22px_rgba(36,86,230,0.10)]">
              <section className="rounded-[20.5px] bg-white p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[15px] font-extrabold text-[#0b1b3a]">Last 7 days</h2>
                  <button type="button" onClick={() => setTab("activity")} className="font-display text-[12.5px] font-extrabold text-[#2456e6]">View All ›</button>
                </div>
                {sectionErrors.missions ? (
                  <div className="mt-3">
                    <ErrorStateSection info={sectionErrors.missions} title="Last 7 days couldn’t load" onRetry={retryLoad} />
                  </div>
                ) : (
                <div className="mt-3.5 grid grid-cols-7 gap-1.5">
                  {last7.map(({ key, mission }) => {
                    const isProtected = protectedDates.has(key);
                    const isToday = key === todayKey;
                    const label = isProtected ? "Protected" : mission ? outcomeLabel(mission) : "No mission";
                    const dot = isToday && mission?.state !== "finished"
                      ? "border-2 border-dashed border-[#2456e6] bg-blue-50/80 text-[#2456e6] shadow-[0_0_12px_rgba(36,86,230,0.28)]"
                      : isProtected
                        ? "bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-[0_4px_14px_rgba(139,92,246,0.42)]"
                        : mission?.outcome === "fully_fulfilled"
                          ? "bg-gradient-to-br from-emerald-400 to-green-600 text-white shadow-[0_4px_14px_rgba(16,185,129,0.42)]"
                          : mission?.outcome === "partially_fulfilled"
                            ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-[0_4px_14px_rgba(245,158,11,0.42)]"
                            : mission?.state === "finished"
                              ? "bg-gradient-to-br from-rose-400 to-red-500 text-white shadow-[0_4px_14px_rgba(244,63,94,0.38)]"
                              : mission
                                ? "border-2 border-rose-300 bg-rose-50 text-rose-600 shadow-[0_2px_8px_rgba(244,63,94,0.18)]"
                                : "bg-slate-100 text-slate-400";
                    return (
                      <div key={key} className="flex flex-col items-center gap-1.5" title={`${key} · ${label}`}>
                        <span
                          style={{ fontFamily: "var(--font-mono-task), monospace" }}
                          className={`grid h-9 w-9 place-items-center rounded-full text-[12px] font-extrabold tabular-nums ${dot}`}
                        >
                          {new Date(`${key}T12:00:00Z`).getUTCDate()}
                        </span>
                        <span className={`text-[10px] font-bold uppercase ${isToday ? "text-[#2456e6]" : "text-slate-400"}`}>
                          {new Date(`${key}T12:00:00Z`).toLocaleDateString("en-IN", { weekday: "narrow", timeZone: "Asia/Kolkata" })}
                        </span>
                      </div>
                    );
                  })}
                </div>
                )}
                <div className="mt-3.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-t border-slate-100 pt-2.5 text-[11px] font-bold text-slate-600">
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.6)]" />Full</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.6)]" />Partial</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-violet-500 shadow-[0_0_6px_rgba(139,92,246,0.6)]" />Protected</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-rose-400 bg-rose-100" />Unattempted</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-dashed border-[#2456e6] bg-blue-50" />Today</span>
                </div>
              </section>
              </div>
            </>
          ) : tab === "activity" ? (
            <>
              <h2 className="mt-5 font-display text-[17px] font-extrabold text-[#0b1b3a]">Mission History</h2>
              <div className="mt-3 space-y-2.5">
                {sectionErrors.missions ? (
                  <ErrorStateSection info={sectionErrors.missions} title="Mission history couldn’t load" onRetry={retryLoad} />
                ) : missions.length === 0 ? (
                  <p className="rounded-[18px] border-2 border-dashed border-slate-300 bg-white/70 px-4 py-8 text-center text-[13px] font-semibold text-slate-400">No missions yet.</p>
                ) : (
                  <>
                    {(showAllMissions ? missions : missions.slice(0, 5)).map((m) => (
                      <div
                        key={m.mission_id}
                        className={`cv-auto rounded-[20px] p-[1.5px] transition-all ${outcomeRingClasses(m)}`}
                      >
                        <button
                          type="button"
                          disabled={!m.report_id}
                          onClick={() => void openReport(m.report_id)}
                          className="flex w-full items-center gap-3 rounded-[18.5px] bg-white px-4 py-3.5 text-left disabled:opacity-90 active:scale-[0.995]"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block font-display text-[15.5px] font-extrabold tracking-[-0.01em] text-[#0b1b3a]">
                              {prettyDate(m.operational_date)}
                            </span>
                            <span
                              style={{ fontFamily: "var(--font-mono-task), monospace" }}
                              className="mt-1 block text-[11.5px] font-semibold tabular-nums text-slate-500"
                            >
                              {m.validated_count}/{m.assignment_count} validated · {minutesLabel(m.elapsed_minutes)} elapsed
                              {m.reconciled ? " · reconciled" : ""}
                            </span>
                          </span>
                          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${outcomeClasses(m)}`}>
                            {outcomeLabel(m)}
                          </span>
                        </button>
                      </div>
                    ))}
                    {missions.length > 5 ? (
                      <button
                        type="button"
                        onClick={() => setShowAllMissions((v) => !v)}
                        className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-[14px] border-2 border-slate-200 bg-white py-3 font-display text-[13px] font-extrabold text-[#2456e6] shadow-xs active:scale-[0.99]"
                      >
                        {showAllMissions ? "Show less (5)" : `Show all ${missions.length} missions ▾`}
                      </button>
                    ) : null}
                  </>
                )}
              </div>

              <h2 className="mt-7 font-display text-[17px] font-extrabold text-[#0b1b3a]">Daily Reports</h2>
              <div className="mt-3 space-y-2.5">
                {sectionErrors.reports ? (
                  <ErrorStateSection info={sectionErrors.reports} title="Daily reports couldn’t load" onRetry={retryLoad} />
                ) : reports.length === 0 ? (
                  <p className="rounded-[18px] border-2 border-dashed border-slate-300 bg-white/70 px-4 py-8 text-center text-[13px] font-semibold text-slate-400">No reports yet — finish a mission to generate one.</p>
                ) : (
                  <>
                    {(showAllReports ? reports : reports.slice(0, 5)).map((r) => {
                      const date = String((r.payload as { operational_date?: string }).operational_date ?? r.generated_at?.slice(0, 10) ?? "");
                      const ring =
                        r.outcome === "fully_fulfilled"
                          ? "bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 shadow-[0_6px_18px_rgba(16,185,129,0.12)]"
                          : r.outcome === "partially_fulfilled"
                            ? "bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-300 shadow-[0_6px_18px_rgba(36,86,230,0.10)]"
                            : "bg-gradient-to-r from-amber-400 via-orange-300 to-rose-300 shadow-[0_6px_18px_rgba(245,158,11,0.12)]";
                      const badge =
                        r.outcome === "fully_fulfilled"
                          ? "bg-[#dcf5e3] text-[#12805c]"
                          : r.outcome === "partially_fulfilled"
                            ? "bg-[#e8f0fe] text-[#2456e6]"
                            : "bg-[#fff1e0] text-[#b45309]";
                      return (
                        <div key={r.id} className={`cv-auto rounded-[20px] p-[1.5px] transition-all ${ring}`}>
                          <button
                            type="button"
                            onClick={() => void openReport(null, r)}
                            className="flex w-full items-center gap-3 rounded-[18.5px] bg-white px-4 py-3.5 text-left active:scale-[0.995]"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block font-display text-[15.5px] font-extrabold tracking-[-0.01em] text-[#0b1b3a]">
                                {date ? prettyDate(date) : "Daily report"}
                              </span>
                              <span
                                style={{ fontFamily: "var(--font-mono-task), monospace" }}
                                className="mt-1 block text-[11.5px] font-semibold tabular-nums text-slate-500"
                              >
                                {minutesLabel(r.elapsed_minutes)} elapsed
                              </span>
                            </span>
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${badge}`}>
                              {r.outcome === "fully_fulfilled" ? "Fully" : r.outcome === "partially_fulfilled" ? "Partial" : "Zero"}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                    {reports.length > 5 ? (
                      <button
                        type="button"
                        onClick={() => setShowAllReports((v) => !v)}
                        className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-[14px] border-2 border-slate-200 bg-white py-3 font-display text-[13px] font-extrabold text-[#2456e6] shadow-xs active:scale-[0.99]"
                      >
                        {showAllReports ? "Show less (5)" : `Show all ${reports.length} reports ▾`}
                      </button>
                    ) : null}
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="mt-4 rounded-[22px] bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-300 p-[1.5px] shadow-[0_8px_22px_rgba(245,158,11,0.12)]">
              <section className="rounded-[20.5px] bg-white p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[15px] font-extrabold text-[#0b1b3a]">Missed-days record</h2>
                  <span className="rounded-full bg-[#eef2f7] px-2.5 py-1 text-[11px] font-extrabold text-slate-500">
                    {sectionErrors.metrics ? "—" : (metrics?.confirmed_avoidable_dates?.length ?? 0)} missed day(s)
                  </span>
                </div>
                {sectionErrors.metrics ? (
                  <ErrorStateSection info={sectionErrors.metrics} title="Accountability couldn’t load" onRetry={retryLoad} />
                ) : (metrics?.active_episodes ?? []).length === 0 ? (
                  <p className="mt-2 text-[13px] font-medium leading-relaxed text-slate-500">No missed-day warnings right now. If a day is missed, it shows here with exactly how to clear it.</p>
                ) : (
                  (metrics?.active_episodes ?? []).map((ep) => (
                    <p key={ep.id} className="mt-2 rounded-[12px] border-2 border-[#f2c879] bg-[#fff9ec] px-3 py-2.5 text-[13px] font-semibold text-amber-800">
                      ⚠️ {episodeLine(ep, metrics?.commitment_streak?.current ?? 0)}
                    </p>
                  ))
                )}
                {pending.length > 0 ? (
                  <p className="mt-2.5 text-[13px] font-medium text-slate-500">
                    {pending.length} mission(s) awaiting reconciliation.{" "}
                    <Link href="/" className="font-extrabold text-[#2456e6] underline underline-offset-2">Reconcile on Today</Link>
                  </p>
                ) : null}
              </section>
              </div>

              <div className="mt-3 rounded-[22px] bg-gradient-to-r from-violet-400 via-indigo-300 to-blue-300 p-[1.5px] shadow-[0_8px_22px_rgba(99,102,241,0.12)]">
              <section className="rounded-[20.5px] bg-white p-4">
                <h2 className="font-display text-[15px] font-extrabold text-[#0b1b3a]">Backlog</h2>
                {sectionErrors.backlog ? (
                  <ErrorStateSection info={sectionErrors.backlog} title="Backlog couldn’t load" onRetry={retryLoad} />
                ) : backlog.length === 0 ? (
                  <p className="mt-2 text-[13px] font-medium text-slate-500">No outstanding commitments. Incomplete days land here and clear when their recovery is validated.</p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {backlog.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-2 rounded-[12px] border border-slate-200 bg-slate-50/70 px-3 py-2.5">
                        <span className="min-w-0">
                          <span className="block truncate font-display text-[13.5px] font-extrabold text-[#102243]">{item.campaign_title}</span>
                          <span className="block text-[11.5px] font-medium text-slate-400">
                            since {item.created_at ? prettyDate(item.created_at.slice(0, 10)) : "—"}
                            {(item.deferrals?.length ?? 0) > 0 ? ` · deferred ×${item.deferrals?.length ?? 0}` : ""}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-[#f1eafe] px-2.5 py-1 text-[11px] font-extrabold text-[#6d3df5]">Recovery</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              </div>

              <div className="mt-3 rounded-[22px] bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 p-[1.5px] shadow-[0_8px_22px_rgba(16,185,129,0.12)]">
              <section className="rounded-[20.5px] bg-white p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[15px] font-extrabold text-[#0b1b3a]">Protected Time</h2>
                  <button type="button" onClick={() => setInfoModal("protection")} className="font-display text-[12.5px] font-extrabold text-[#2456e6]">How it works</button>
                </div>
                {sectionErrors.protections ? (
                  <ErrorStateSection info={sectionErrors.protections} title="Protected Time couldn’t load" onRetry={retryLoad} />
                ) : protections.length === 0 ? (
                  <p className="mt-2 text-[13px] font-medium text-slate-500">No protected days recorded. Activate protection from Settings when exams or college need the day.</p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {protections.slice(0, 8).map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-2 rounded-[12px] border border-slate-200 bg-slate-50/70 px-3 py-2.5">
                        <span className="min-w-0">
                          <span className="block truncate font-display text-[13.5px] font-extrabold capitalize text-[#102243]">{p.reason_category}</span>
                          <span className="block text-[11.5px] font-medium text-slate-400">{(p.covered_dates ?? []).join(", ")}</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-[#dcf5e3] px-2.5 py-1 text-[11px] font-extrabold text-[#12805c]">{p.deactivated_by ?? "Active"}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
              </div>
            </>
          )}
        </main>
        <BottomNav active="Monitor" />

        {infoModal ? (
          <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[#0b1b3a]/45 p-3 sm:items-center" role="dialog" aria-modal="true" onClick={() => setInfoModal(null)}>
            <div className="max-h-[80dvh] w-full max-w-[430px] overflow-y-auto rounded-[22px] border-2 border-slate-200 bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-[18px] font-extrabold text-[#0b1b3a]">
                  {infoModal === "commitment" ? "Commitment streak" : infoModal === "communication" ? "Communication streak" : "Protected Time"}
                </h2>
                <button type="button" aria-label="Close" onClick={() => setInfoModal(null)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-slate-200 bg-white text-slate-500">✕</button>
              </div>
              <p className="mt-2.5 text-[13.5px] font-medium leading-relaxed text-slate-600">
                {infoModal === "commitment" &&
                  "Consecutive eligible days ending with a fully fulfilled mission. Protected and non-working days pause the streak instead of breaking it. An unfinished today doesn’t break it yet — an unresolved past day does, until reconciled."}
                {infoModal === "communication" &&
                  "Consecutive eligible days with the compulsory Communication commitment validated (2 of 3 spoken-practice answers). Same pause rules as the commitment streak."}
                {infoModal === "protection" &&
                  "One operational date excused by you (holiday, examination, assignment, college). It pauses streaks and the season counter, shifts the season deadline, and never counts as a failure. Activate it from Settings before the day begins."}
              </p>
              <p className="mt-3 rounded-[12px] bg-[#eef2f7] px-3 py-2.5 font-display text-[13px] font-extrabold text-[#102243]">
                {infoModal === "commitment" && `Current: ${metrics?.commitment_streak?.current ?? 0} day(s)`}
                {infoModal === "communication" && `Current: ${metrics?.communication_streak?.current ?? 0} day(s)`}
                {infoModal === "protection" && `${protections.length} protected interval(s) on record`}
              </p>
            </div>
          </div>
        ) : null}

        {reportModal ? (
          <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[#0b1b3a]/45 p-3 sm:items-center" role="dialog" aria-modal="true" onClick={() => setReportModal(null)}>
            <div className="max-h-[82dvh] w-full max-w-[430px] overflow-y-auto rounded-[22px] border-2 border-slate-200 bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#2456e6]">Daily report</p>
                  <h2 className="mt-1 font-display text-[20px] font-extrabold capitalize text-[#0b1b3a]">{(reportModal.outcome ?? "").replace(/_/g, " ")}</h2>
                </div>
                <button type="button" aria-label="Close report" onClick={() => setReportModal(null)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-slate-200 bg-white text-slate-500">✕</button>
              </div>
              <dl className="mt-4 space-y-2 text-[13.5px]">
                <div className="flex justify-between"><dt className="font-semibold text-slate-500">Time taken</dt><dd className="font-display font-extrabold tabular-nums text-[#102243]">{minutesLabel(reportModal.elapsed_minutes)}</dd></div>
                {reportModal.planned_total_minutes != null ? (
                  <div className="flex justify-between"><dt className="font-semibold text-slate-500">Planned total</dt><dd className="font-display font-extrabold tabular-nums text-[#102243]">{minutesLabel(reportModal.planned_total_minutes)}</dd></div>
                ) : null}
                <div className="flex justify-between"><dt className="font-semibold text-slate-500">Extra work</dt><dd className="font-display font-extrabold capitalize text-[#102243]">{(reportModal.extraWork ?? "not indicated").replace(/_/g, " ")}</dd></div>
              </dl>
              <ul className="mt-4 space-y-2">
                {reportModal.assignments.map((a) => (
                  <li key={a.campaign_slug} className="flex items-center justify-between gap-2 rounded-[12px] border border-slate-200 bg-slate-50/70 px-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block truncate font-display text-[13.5px] font-extrabold text-[#102243]">{a.campaign_title ?? a.campaign_slug}</span>
                      <span className="block text-[11.5px] font-medium text-slate-400">{a.attempts} attempt(s){a.failed_attempts ? ` · ${a.failed_attempts} failed` : ""}</span>
                      {a.effort_minutes != null ? (
                        <span className={`block text-[11.5px] font-bold ${a.effort_status === "under" ? "text-rose-600" : "text-slate-500"}`}>
                          Effort {minutesLabel(a.effort_minutes)} of {minutesLabel(a.planned_minutes ?? null)} planned
                          {a.effort_status === "under" && a.planned_minutes != null
                            ? ` · under by ${minutesLabel(a.planned_minutes - a.effort_minutes)}`
                            : ""}
                        </span>
                      ) : null}
                    </span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${a.status === "validated" ? "bg-[#dcf5e3] text-[#12805c]" : "bg-[#fff1e0] text-[#b45309]"}`}>
                      {a.status === "validated" ? "Validated" : "Not validated"}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11.5px] font-medium italic leading-relaxed text-slate-400">“Time taken” means clock time from start to finish. Per-task effort is focus-timer time, or a sequential estimate when no focus tap was recorded. Reports are immutable once generated.</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
