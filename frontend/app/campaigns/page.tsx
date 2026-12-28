"use client";

/*
 * Campaigns — your live season, from the backend (/bootstrap onboarding
 * season + completed-season summary). Curriculum detail comes from the one
 * canonical roadmap source (frontend/lib/roadmap.ts). Season dates stay
 * exactly as approved in your plan; nothing is invented here.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import SubPage from "@/components/SubPage";
import { InlineLoader, SkeletonRows } from "@/components/LoadingSkeleton";
import { ErrorStateSection, errorInfo, type ErrorInfo } from "@/components/ErrorState";
import { ApiError, getBootstrap, getPlan, type CompletedSeason, type OnboardingSeason } from "@/lib/api";
import { PROJECT_ASCEND_CAMPAIGNS } from "@/lib/roadmap";

const BACKEND_TO_ROADMAP: Record<string, string> = {
  dsa: "dsa",
  "ai-engineering": "ai",
  "communication-leadership": "communication",
  communication: "communication",
  "core-cs-aptitude": "corecs",
};

const FOCUS: Record<string, string[]> = {
  dsa: ["Array Hybrid bridge (Vol.1→2)", "2–3 questions/day", "Defend & revisit"],
  "ai-engineering": ["L1 LLM 101", "Build every level", "HeroRAG learning"],
  "communication-leadership": ["Speak aloud daily", "Review mistakes", "Repeat with improvement"],
  communication: ["Speak aloud daily", "Review mistakes", "Repeat with improvement"],
  "core-cs-aptitude": ["Timed sets daily", "Review mistakes", "Redo wrong questions"],
};

function minutesLabel(minutes: number | null): string {
  if (minutes === null || typeof minutes !== "number" || Number.isNaN(minutes)) return "—";
  if (minutes % 60 === 0) return `${minutes / 60}h`;
  if (minutes >= 90) return `${Math.round((minutes / 60) * 10) / 10}h`;
  return `${minutes}m`;
}

export default function CampaignsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [season, setSeason] = useState<OnboardingSeason | null>(null);
  const [completed, setCompleted] = useState<CompletedSeason | null>(null);
  const [completedFlag, setCompletedFlag] = useState(false);
  const [plannedSeasons, setPlannedSeasons] = useState<OnboardingSeason[]>([]);
  const [loadError, setLoadError] = useState<ErrorInfo | null>(null);

  async function loadSeason() {
    try {
      const boot = await getBootstrap();
      setSeason(boot.onboarding?.season ?? null);
      setCompleted(boot.completed_season ?? null);
      setCompletedFlag(Boolean(boot.onboarding?.completed));
      setLoadError(null);
      const plan = await getPlan().catch(() => null);
      if (plan) setPlannedSeasons(Array.isArray(plan.seasons) ? plan.seasons : []);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setLoadError(errorInfo(err, "Could not load your season."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSeason();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const activeSlugs = new Set((season?.campaigns ?? []).map((c) => BACKEND_TO_ROADMAP[c.slug] ?? c.slug));
  const upcoming = PROJECT_ASCEND_CAMPAIGNS.filter((c) => !activeSlugs.has(c.id));
  const totalMinutes = (season?.campaigns ?? []).reduce((s, c) => s + (c.planned_minutes ?? 0), 0);
  const isDraftNext = completedFlag && season?.status === "draft";

  return (
    <SubPage title="Campaigns" subtitle="Your live season, from your approved plan">
      {loading ? (
        <div className="mt-5">
          <InlineLoader label="Loading campaigns" />
          <SkeletonRows count={3} />
        </div>
      ) : loadError ? (
        <div className="mt-5">
          <ErrorStateSection
            info={loadError}
            title="Your season couldn’t load"
            body="Your season and campaigns couldn’t be loaded, so this page is paused rather than showing a misleading empty season."
            onRetry={() => {
              setLoading(true);
              setLoadError(null);
              void loadSeason();
            }}
          />
        </div>
      ) : (
        <>
          {completed ? (
            <div className="mt-5 rounded-[18px] border-2 border-[#9adbb5] bg-[#eefaf1] p-4">
              <p className="font-display text-[15px] font-extrabold text-[#12805c]">{completed.name} complete</p>
              <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-slate-600">
                {completed.eligible_days} eligible days · {completed.missions_finished} missions finished · {completed.fully_fulfilled} fully fulfilled.
                {isDraftNext ? " Your next season below is a draft — review and accept it when ready." : ""}
              </p>
            </div>
          ) : null}

          <section className="mt-5 overflow-hidden rounded-[24px] border-2 border-[#2b3f8f] bg-gradient-to-br from-[#0b1b4d] via-[#1d3a9e] to-[#6d3df5] p-5 shadow-[0_16px_38px_rgba(29,58,158,0.35)]">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-blue-200">
              {season?.status === "draft" ? (isDraftNext ? "Next season draft" : "Season draft — not begun") : season?.status === "planned" ? "Next season — planned" : season?.status === "completed" ? "Completed season" : "Active season"}
            </p>
            <h2 className="mt-2 font-display text-[22px] font-extrabold leading-tight text-white">{season?.name ?? "No season yet"}</h2>
            {season?.objectives ? <p className="mt-2 text-[13px] font-medium leading-relaxed text-blue-100/90">{season.objectives}</p> : null}
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              <span className="rounded-full border border-white/35 bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white">
                Starts {season?.activation_date ?? "when you accept"}
              </span>
              <span className="rounded-full border border-white/35 bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white">
                Deadline {season?.original_end_date ?? "not finalized"}
              </span>
              <span className="rounded-full border border-white/35 bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white">
                {totalMinutes > 0 ? `${minutesLabel(totalMinutes)} planned / day` : "No daily plan yet"}
              </span>
            </div>
            {!season || season.status === "draft" ? (
              <Link href="/onboarding" className="mt-4 inline-flex min-h-[44px] items-center rounded-[12px] bg-white px-4 font-display text-[13.5px] font-extrabold text-[#2456e6]">
                {isDraftNext ? "Review next season" : "Review & accept season"}
              </Link>
            ) : null}
          </section>

          <h2 className="mt-7 flex items-center gap-2.5 font-display text-[19px] font-extrabold leading-[1.25] tracking-[-0.01em] text-[#0b1b3a]">
            <span aria-hidden className="h-6 w-[6px] rounded-full bg-gradient-to-b from-[#2f6fed] to-[#7c4dff]" />
            {season?.status === "draft" ? "Planned campaigns" : "Active campaigns"}
          </h2>
          <p className="mt-1 text-[13px] font-medium text-slate-500">
            {(season?.campaigns ?? []).filter((c) => c.mode === "primary").length} primary · {(season?.campaigns ?? []).filter((c) => c.mode !== "primary").map((c) => c.title).join(", ") || "—"} continuous
          </p>

          <div className="mt-4 space-y-4">
            {(season?.campaigns ?? []).map((sc) => {
              const canonical = PROJECT_ASCEND_CAMPAIGNS.find((c) => c.id === BACKEND_TO_ROADMAP[sc.slug]);
              return (
                <article key={sc.slug} className="relative overflow-hidden rounded-[20px] border-2 border-slate-300 bg-white p-4 pl-5 shadow-[0_8px_22px_rgba(15,23,42,0.08)]">
                  <span aria-hidden className={`absolute inset-y-0 left-0 w-[7px] bg-gradient-to-b ${canonical?.accent ?? "from-slate-400 to-slate-500"}`} />
                  <div className="flex items-start gap-3">
                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-[12px] border-2 border-white text-[18px] shadow-sm ring-1 ring-slate-900/10 ${canonical?.tint ?? "bg-slate-50"}`} aria-hidden>
                      {canonical?.emoji ?? "•"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[16.5px] font-extrabold leading-tight text-[#102243]">{sc.title}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${sc.mode === "primary" ? "bg-[#e8f0fe] text-[#2456e6]" : "bg-[#eef2f7] text-slate-600"}`}>
                          {sc.mode}
                        </span>
                        {sc.is_compulsory ? (
                          <span className="rounded-full bg-[#dcf5e3] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#12805c]">Compulsory</span>
                        ) : null}
                        <span className="rounded-full bg-[#eef2f7] px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-slate-600">
                          {minutesLabel(sc.planned_minutes)} planned
                        </span>
                      </div>
                    </div>
                  </div>
                  {(FOCUS[sc.slug] ?? []).length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(FOCUS[sc.slug] ?? []).map((f) => (
                        <span key={f} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11.5px] font-semibold text-slate-600">{f}</span>
                      ))}
                    </div>
                  ) : null}
                  {canonical ? (
                    <p className="mt-3 break-words text-[13px] font-medium leading-[1.55] text-slate-600">{canonical.objective}</p>
                  ) : null}
                </article>
              );
            })}
            {!season || (season?.campaigns ?? []).length === 0 ? (
              <p className="rounded-[18px] border-2 border-dashed border-slate-300 bg-white/70 px-4 py-8 text-center text-[13px] font-semibold text-slate-400">
                No campaigns in a season yet.
              </p>
            ) : null}
          </div>

          <div className="mt-5 rounded-[20px] border-2 border-slate-300 bg-white p-4 shadow-[0_8px_22px_rgba(15,23,42,0.08)]">
            <p className="font-display text-[16px] font-extrabold text-[#102243]">At most 2 primary slots</p>
            <p className="mt-1.5 text-[13.5px] leading-[1.45] text-slate-500">
              Primary campaigns change only with an approved season plan. Communication &amp; Leadership stays compulsory in normal seasons.
            </p>
          </div>

          <div className="mt-4 rounded-[20px] border-2 border-dashed border-slate-400 bg-white/80 p-5 shadow-[0_6px_18px_rgba(15,23,42,0.06)]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-[16px] font-extrabold text-[#102243]">Future seasons</p>
                <p className="mt-1 text-[13px] font-medium leading-relaxed text-slate-500">
                  Planned seasons activate automatically on their start date (or right
                  after the previous season completes when no date is set).
                </p>
              </div>
              <Link
                href="/planner"
                className="shrink-0 rounded-[11px] bg-[#2456e6] px-3.5 py-2.5 font-display text-[12.5px] font-extrabold text-white"
              >
                Edit future seasons
              </Link>
            </div>
            {plannedSeasons.length > 0 ? (
              <div className="mt-3.5 space-y-2.5">
                {plannedSeasons.map((s) => (
                  <div key={s.id} className="rounded-[14px] border border-slate-200 bg-white px-3.5 py-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-display text-[14px] font-extrabold text-[#102243]">{s.name}</p>
                      <p className="shrink-0 text-[11.5px] font-bold text-slate-400">
                        {s.original_start_date && s.original_end_date
                          ? `${s.original_start_date} → ${s.original_end_date}`
                          : s.original_start_date
                            ? `Starts ${s.original_start_date}`
                            : "Dates not finalized"}
                      </p>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {s.campaigns.map((c) => (
                        <span key={c.slug} className="rounded-full bg-[#eef2f7] px-2.5 py-1 text-[11px] font-bold text-slate-600">
                          {c.title} · {c.mode}
                          {c.planned_minutes != null ? ` · ${minutesLabel(c.planned_minutes)}` : ""}
                          {c.is_compulsory ? " · compulsory" : ""}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <p className="mt-2 text-[13px] font-medium leading-relaxed text-slate-500">
                  Remaining roadmap campaigns enter through future approved seasons:
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {upcoming.map((c) => (
                    <span key={c.id} className="rounded-full bg-[#eef2f7] px-2.5 py-1 text-[11.5px] font-bold text-slate-500">{c.title}</span>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </SubPage>
  );
}
