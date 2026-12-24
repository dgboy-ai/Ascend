"use client";

/*
 * First-launch onboarding (Welcome → Roadmap → Season review).
 * Persisted server-side: the step and draft season come from /bootstrap and
 * /onboarding, step changes are saved with PUT /onboarding/step, and the
 * season is activated only by explicit acceptance (POST /onboarding/accept-season).
 * Accepting the season prepares today's mission but does not start it.
 */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import RoadmapCampaignCard from "@/components/RoadmapCampaignCard";
import SeasonPlanner from "@/components/SeasonPlanner";
import { ErrorStateFull, errorInfo, type ErrorInfo } from "@/components/ErrorState";
import { clearUnsaved, readUnsaved, stashUnsaved } from "@/lib/unsaved";
import { PROJECT_ASCEND_CAMPAIGNS } from "@/lib/roadmap";
import {
  ApiError,
  acceptSeason,
  getBootstrap,
  patchDraftSeason,
  setOnboardingStep,
  type OnboardingSeason,
  type SeasonPlanPayload,
} from "@/lib/api";

type Step = "welcome" | "roadmap" | "season_review" | "future_seasons";

const STEP_ORDER: Step[] = ["welcome", "roadmap", "season_review", "future_seasons"];

function minutesLabel(minutes: number | null): string {
  if (minutes === null || typeof minutes !== "number" || Number.isNaN(minutes)) return "Not set";
  if (minutes % 60 === 0) return `${minutes / 60}h`;
  if (minutes >= 90) return `${Math.round((minutes / 60) * 10) / 10}h`;
  return `${minutes}m`;
}

const primaryBtn =
  "min-h-[54px] w-full rounded-[15px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] font-display text-[15.5px] font-extrabold text-white shadow-[0_10px_22px_rgba(36,86,230,0.35)] transition active:scale-[0.99] disabled:opacity-60";
const ghostBtn =
  "min-h-[48px] rounded-[14px] border-2 border-slate-300 bg-white font-display text-[14.5px] font-extrabold text-slate-600 active:bg-slate-50";

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [step, setStep] = useState<Step>("welcome");
  const [season, setSeason] = useState<OnboardingSeason | null>(null);
  const [openSlug, setOpenSlug] = useState<string | null>("foundation");
  const [busy, setBusy] = useState(false);
  type PlanCampaign = {
    slug: string;
    title: string;
    mode: string;
    plannedMinutes: number;
    isCompulsory: boolean;
  };
  const [planName, setPlanName] = useState("");
  const [planObjectives, setPlanObjectives] = useState("");
  const [planStart, setPlanStart] = useState("");
  const [planDeadline, setPlanDeadline] = useState("");
  const [planCampaigns, setPlanCampaigns] = useState<PlanCampaign[]>([]);
  const [planSaved, setPlanSaved] = useState(false);
  const [planSaveFailed, setPlanSaveFailed] = useState(false);
  const [bootError, setBootError] = useState<ErrorInfo | null>(null);
  const lastDraftPayloadRef = useRef<SeasonPlanPayload | null>(null);
  const syncedSeasonRef = useRef<string | null>(null);

  useEffect(() => {
    if (season && step === "season_review" && syncedSeasonRef.current !== season.id) {
      syncedSeasonRef.current = season.id;
      setPlanName(season.name);
      setPlanObjectives(season.objectives);
      setPlanStart(season.original_start_date ?? "");
      setPlanDeadline(season.original_end_date ?? "");
      setPlanCampaigns(
        (season.campaigns ?? []).map((c) => ({
          slug: c.slug,
          title: c.title,
          mode: c.mode,
          plannedMinutes: c.planned_minutes ?? 30,
          isCompulsory: c.is_compulsory,
        }))
      );
    }
  }, [season, step]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const boot = await getBootstrap();
        if (cancelled) return;
        if (boot.onboarding?.completed && boot.onboarding.season?.status === "active") {
          // An active (or future-start accepted) season exists: onboarding is done.
          // Draft/planned seasons with no active season = next-season review below.
          router.replace("/");
          return;
        }
        setFirstName((boot.user?.display_name || "").trim().split(/\s+/)[0] ?? "");
        setSeason(boot.onboarding?.season ?? null);
        setStep(
          boot.onboarding?.completed
            ? "season_review"
            : STEP_ORDER.includes(boot.onboarding?.step as Step)
              ? (boot.onboarding.step as Step)
              : "welcome"
        );
        // Restore plan edits stashed before a session-expiry redirect.
        const stash = readUnsaved<{
          planName?: string; planObjectives?: string; planStart?: string; planDeadline?: string;
          planCampaigns?: PlanCampaign[];
        }>("onboarding-plan");
        if (stash && Array.isArray(stash.planCampaigns) && stash.planCampaigns.length > 0) {
          if (typeof stash.planName === "string") setPlanName(stash.planName);
          if (typeof stash.planObjectives === "string") setPlanObjectives(stash.planObjectives);
          if (typeof stash.planStart === "string") setPlanStart(stash.planStart);
          if (typeof stash.planDeadline === "string") setPlanDeadline(stash.planDeadline);
          setPlanCampaigns(stash.planCampaigns);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          router.replace("/login");
        } else {
          setBootError(errorInfo(err, "Could not load onboarding."));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  // Device-local plan stash (survives session-expiry redirects).
  // NOTE: must stay above the loading/bootError early returns below —
  // hooks after a conditional return break the rules of hooks.
  useEffect(() => {
    if (season && planCampaigns.length > 0) {
      stashUnsaved("onboarding-plan", { planName, planObjectives, planStart, planDeadline, planCampaigns });
    }
  }, [season, planName, planObjectives, planStart, planDeadline, planCampaigns]);

  async function goTo(next: Step) {
    const previous = step;
    setStep(next);
    setError(null);
    try {
      const status = await setOnboardingStep(next);
      setSeason(status.season);
    } catch (err) {
      setStep(previous);
      setError(err instanceof Error ? err.message : "Could not save your progress. Try again.");
    }
  }

  async function accept() {
    setBusy(true);
    setError(null);
    try {
      if (planStart && planDeadline && planDeadline < planStart) {
        setError("Deadline cannot be before the start date.");
        return;
      }
      if (planCampaigns.filter((c) => c.mode === "primary").length > 2) {
        setError("A season has at most two primary campaigns.");
        return;
      }
      await acceptSeason({
        name: planName.trim() || undefined,
        objectives: planObjectives,
        original_start_date: planStart || null,
        original_end_date: planDeadline || null,
        campaigns: planCampaigns.map((c) => ({
          slug: c.slug,
          mode: c.mode,
          planned_minutes: Number(c.plannedMinutes),
          is_compulsory: c.isCompulsory,
        })),
      });
      clearUnsaved("onboarding-plan");
      // Season 01 is accepted. Step 4: optional future-seasons planning
      // (skippable; editable later from Campaigns).
      setStep("future_seasons");
      window.scrollTo({ top: 0 });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/login");
      } else {
        setError(err instanceof Error ? err.message : "Could not accept the season. Try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
        <div className="flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center border-x-2 border-slate-300 bg-white px-6 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
          <p className="bg-gradient-to-r from-[#12275a] to-[#2456e6] bg-clip-text font-display text-[30px] font-extrabold tracking-[-0.02em] text-transparent">
            Ascend
          </p>
          <p className="mt-3 font-display text-[13px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
            Loading…
          </p>
        </div>
      </div>
    );
  }

  if (bootError) {
    return (
      <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
        <div className="flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 bg-white shadow-[0_0_40px_rgba(15,30,61,0.10)]">
          <ErrorStateFull
            info={bootError}
            title="Onboarding couldn’t load"
            body="Your progress couldn’t be loaded, so onboarding is paused rather than showing a misleading fresh start. Anything you already saved is safe."
            onRetry={() => window.location.reload()}
          />
        </div>
      </div>
    );
  }

  const stepIndex = STEP_ORDER.indexOf(step);
  const plannedTotal = (season?.campaigns ?? []).reduce(
    (sum, c) => sum + (c.planned_minutes ?? 0),
    0
  );

  // Editable season plan helpers (state/hooks live at the top with other hooks).
  const editableTotal = planCampaigns.reduce((sum, c) => sum + (Number(c.plannedMinutes) || 0), 0);
  const durationLabel = (() => {
    if (planStart && planDeadline) {
      const days = Math.round((Date.parse(planDeadline) - Date.parse(planStart)) / 86400000) + 1;
      if (days >= 1) return `${days} calendar days`;
    }
    if (season?.planned_eligible_days) return `${season.planned_eligible_days} eligible days`;
    return "Set both dates to finalize";
  })();

  async function saveDraft(payload: SeasonPlanPayload): Promise<boolean> {
    lastDraftPayloadRef.current = payload;
    try {
      const status = await patchDraftSeason(payload);
      setSeason(status.season);
      setError(null);
      setPlanSaveFailed(false);
      setPlanSaved(true);
      window.setTimeout(() => setPlanSaved(false), 1600);
      return true;
    } catch (err) {
      setPlanSaveFailed(true);
      setError(errorInfo(err, "Could not save your changes. Try again.").message);
      return false;
    }
  }

  function updatePlanCampaign(slug: string, patch: Partial<PlanCampaign>, saveNow = false) {
    const next = planCampaigns.map((c) => (c.slug === slug ? { ...c, ...patch } : c));
    if (patch.mode === "primary" && next.filter((c) => c.mode === "primary").length > 2) {
      setError("A season has at most two primary campaigns.");
      return;
    }
    setPlanCampaigns(next);
    if (saveNow) {
      const entry = next.find((c) => c.slug === slug);
      if (entry) {
        void saveDraft({
          campaigns: [{
            slug: entry.slug,
            mode: entry.mode,
            planned_minutes: Number(entry.plannedMinutes),
            is_compulsory: entry.isCompulsory,
          }],
        });
      }
    }
  }

  // Roadmap card ids differ from backend campaign slugs for most campaigns;
  // map explicitly so add/remove talks to the API in backend slugs.
  const ROADMAP_SLUG: Record<string, string> = {
    foundation: "foundation",
    dsa: "dsa",
    ai: "ai-engineering",
    amazon: "amazon-level-engineering",
    aws: "aws-cloud",
    corecs: "core-cs-aptitude",
    communication: "communication-leadership",
    "ai-assisted": "ai-assisted-development",
    projects: "project-inventory",
    sidequests: "side-quests",
    career: "career-ship",
  };

  const availableToAdd = PROJECT_ASCEND_CAMPAIGNS.filter(
    (c) => !planCampaigns.some((p) => p.slug === (ROADMAP_SLUG[c.id] ?? c.id))
  );

  async function addPlanCampaign(roadmapId: string) {
    const campaign = PROJECT_ASCEND_CAMPAIGNS.find((c) => c.id === roadmapId);
    const slug = ROADMAP_SLUG[roadmapId] ?? roadmapId;
    if (!campaign || planCampaigns.some((p) => p.slug === slug)) return;
    const previous = planCampaigns;
    setPlanCampaigns([...planCampaigns, {
      slug, title: campaign.title, mode: "continuous", plannedMinutes: 30, isCompulsory: false,
    }]);
    const ok = await saveDraft({
      campaigns: [{ slug, mode: "continuous", planned_minutes: 30, is_compulsory: false }],
    });
    if (!ok) setPlanCampaigns(previous);
  }

  async function removePlanCampaign(slug: string) {
    if (planCampaigns.length <= 1) return;
    const previous = planCampaigns;
    setPlanCampaigns(planCampaigns.filter((p) => p.slug !== slug));
    const ok = await saveDraft({ remove_campaign_slugs: [slug] });
    if (!ok) setPlanCampaigns(previous);
  }

  const planLabelCls =
    "block font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400";
  const planInputCls =
    "mt-2 h-[52px] w-full rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 text-[15px] font-semibold text-[#102243] outline-none transition focus:border-[#2456e6] focus:bg-white focus:ring-4 focus:ring-[#2456e6]/15";

  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <div className="flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 bg-gradient-to-b from-white via-[#f8fafc] to-[#f1f5fa] px-5 pb-10 pt-8 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        {/* Progress */}
        <div className="flex items-center gap-2" aria-label={`Step ${stepIndex + 1} of ${STEP_ORDER.length}`}>
          {STEP_ORDER.map((s, i) => (
            <span
              key={s}
              className={`h-[6px] flex-1 rounded-full ${i <= stepIndex ? "bg-gradient-to-r from-[#2f6fed] to-[#7c4dff]" : "bg-slate-200"}`}
            />
          ))}
        </div>
        <p className="mt-2 font-display text-[11.5px] font-extrabold uppercase tracking-[0.09em] text-slate-400">
          Step {stepIndex + 1} of {STEP_ORDER.length}
        </p>

        {error ? (
          <p role="alert" className="mt-4 rounded-[14px] border-2 border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-semibold leading-snug text-red-700">
            {error}
          </p>
        ) : null}

        {step === "welcome" ? (
          <section className="mt-8 flex flex-1 flex-col">
            <span aria-hidden className="grid h-[72px] w-[72px] place-items-center rounded-[22px] bg-gradient-to-br from-[#2f6fed] to-[#7c4dff] shadow-[0_12px_28px_rgba(47,111,246,0.38)]">
              <svg viewBox="0 0 24 24" className="h-10 w-10" fill="white" aria-hidden>
                <path d="M3 20h18L14.5 6.5 19 12l-3.5-4L9 14l-2.5-3L3 20Z" />
              </svg>
            </span>
            <h1 className="mt-6 font-display text-[32px] font-extrabold leading-tight text-[#0b1b3a]">
              Welcome{firstName ? `, ${firstName}` : ""}.
            </h1>
            <p className="mt-2 font-serif text-[19px] italic leading-snug text-slate-500">
              From AI-assisted developer to independent software engineer.
            </p>
            <p className="mt-4 text-[14.5px] font-medium leading-relaxed text-slate-500">
              Ascend is your daily operating system for Project Ascend: one honest
              mission at a time, recorded truthfully, every day.
            </p>

            <div className="mt-6 rounded-[20px] border-2 border-slate-200 bg-white p-4 shadow-[0_8px_22px_rgba(15,30,61,0.08)]">
              <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#2456e6]">
                Your first season
              </p>
              <p className="mt-1 font-display text-[17px] font-extrabold leading-snug text-[#102243]">
                {season?.name ?? "Season 01 — Independent Programmer"}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-[#e8f0fe] px-2.5 py-1 text-[11.5px] font-extrabold text-[#2456e6]">
                  {season ? `${(season.campaigns ?? []).length} daily commitments` : "Daily commitments decided next"}
                </span>
                <span className="rounded-full bg-[#eef2f7] px-2.5 py-1 text-[11.5px] font-extrabold text-slate-600">
                  {plannedTotal > 0 ? `${minutesLabel(plannedTotal)} / day` : "Hours decided in Season review"}
                </span>
                <span className="rounded-full bg-[#eef2f7] px-2.5 py-1 text-[11.5px] font-extrabold text-slate-600">
                  {season?.original_start_date ? `Starts ${season.original_start_date}` : "Start date set in Season review"}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {[
                {
                  n: "1",
                  title: "Explore the roadmap",
                  body: "Eleven campaigns toward May 2028 — expand any campaign to review its curriculum.",
                },
                {
                  n: "2",
                  title: "Review Season 01",
                  body: "DSA and AI Engineering as primary work, Communication compulsory every day. Hours and dates are editable before you accept.",
                },
                {
                  n: "3",
                  title: "Accept and begin",
                  body: "Accepting activates the season from your chosen start date. Your first mission begins when you press Start on Today.",
                },
              ].map((row) => (
                <div key={row.n} className="flex items-start gap-3.5 rounded-[18px] border-2 border-slate-200 bg-white px-4 py-3.5 shadow-[0_4px_14px_rgba(15,23,42,0.05)]">
                  <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-gradient-to-br from-[#2f6fed] to-[#7c4dff] font-display text-[16px] font-extrabold text-white shadow-[0_4px_12px_rgba(47,111,246,0.30)]">
                    {row.n}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[15px] font-extrabold text-[#102243]">{row.title}</span>
                    <span className="mt-0.5 block text-[13px] font-medium leading-relaxed text-slate-500">{row.body}</span>
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-6 text-center font-serif text-[15px] italic text-slate-400">
              “One punch. A thousand times.”
            </p>

            <div className="mt-auto pt-8">
              <button type="button" className={primaryBtn} onClick={() => void goTo("roadmap")}>
                Explore your roadmap
              </button>
            </div>
          </section>
        ) : null}

        {step === "roadmap" ? (
          <section className="mt-6 flex flex-1 flex-col">
            <h1 className="font-display text-[26px] font-extrabold leading-tight text-[#0b1b3a]">
              Project Ascend
            </h1>
            <p className="mt-1.5 text-[14px] font-medium leading-snug text-slate-500">
              Eleven campaigns toward May 2028. Tap any campaign to expand
              its curriculum — smooth-open, one at a time.
            </p>
            <div className="mt-5 space-y-3.5">
              {PROJECT_ASCEND_CAMPAIGNS.map((c) => (
                <RoadmapCampaignCard
                  key={c.id}
                  campaign={c}
                  open={openSlug === c.id}
                  onToggle={() => setOpenSlug(openSlug === c.id ? null : c.id)}
                />
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              <button type="button" className={`${ghostBtn} px-5`} onClick={() => void goTo("welcome")}>
                Back
              </button>
              <button type="button" className={`${primaryBtn} flex-1`} onClick={() => void goTo("season_review")}>
                View Recommended Season
              </button>
            </div>
          </section>
        ) : null}

        {step === "season_review" && season?.status === "planned" ? (
          <section className="mt-6 flex flex-1 flex-col">
            <h1 className="font-display text-[26px] font-extrabold leading-tight text-[#0b1b3a]">
              Plan future seasons
            </h1>
            <p className="mt-1.5 text-[14px] font-medium leading-snug text-slate-500">
              Your previous season is complete. Review the planned seasons below —
              edit dates and campaigns, or leave the recommendations as-is. Each
              activates automatically when due.
            </p>
            <div className="mt-5">
              <SeasonPlanner doneLabel="Done" onDone={() => router.replace("/")} />
            </div>
          </section>
        ) : null}

        {step === "future_seasons" ? (
          <section className="mt-6 flex flex-1 flex-col">
            <h1 className="font-display text-[26px] font-extrabold leading-tight text-[#0b1b3a]">
              Plan future seasons
            </h1>
            <p className="mt-1.5 text-[14px] font-medium leading-snug text-slate-500">
              Season 01 is set. These recommendations cover Seasons 02–07 — tweak
              anything or skip; you can edit them anytime from Campaigns.
            </p>
            <div className="mt-5">
              <SeasonPlanner doneLabel="Continue to Today" onDone={() => router.replace("/")} />
            </div>
          </section>
        ) : null}

        {step === "season_review" && season && season.status !== "planned" ? (
          <section className="mt-6 flex flex-1 flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-[11.5px] font-extrabold uppercase tracking-[0.09em] text-[#2456e6]">
                  Recommended for you
                </p>
                <p className="mt-1 text-[13px] font-medium text-slate-500">
                  Edit anything here — after you begin, the plan locks.
                </p>
              </div>
              {planSaveFailed ? (
                <button
                  type="button"
                  onClick={() => { if (lastDraftPayloadRef.current) void saveDraft(lastDraftPayloadRef.current); }}
                  className="shrink-0 rounded-full bg-[#fdecec] px-2.5 py-1 font-display text-[11px] font-extrabold text-red-600 ring-1 ring-red-200"
                >
                  Not saved — Retry
                </button>
              ) : planSaved ? (
                <span className="shrink-0 rounded-full bg-[#dcf5e3] px-2.5 py-1 font-display text-[11px] font-extrabold text-[#12805c]">
                  Saved
                </span>
              ) : null}
            </div>

            <div className="mt-5 space-y-5">
              <label className="block">
                <span className={planLabelCls}>Season name</span>
                <input
                  className={`${planInputCls} font-display text-[17px] font-extrabold`}
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  onBlur={(e) => void saveDraft({ name: e.currentTarget.value })}
                  placeholder="Season 01 — Independent Programmer"
                />
              </label>

              <label className="block">
                <span className={planLabelCls}>Objectives</span>
                <textarea
                  className="mt-2 min-h-[88px] w-full resize-y rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 py-3 text-[14px] font-medium leading-relaxed text-[#102243] outline-none transition focus:border-[#2456e6] focus:bg-white focus:ring-4 focus:ring-[#2456e6]/15"
                  value={planObjectives}
                  onChange={(e) => setPlanObjectives(e.target.value)}
                  onBlur={(e) => void saveDraft({ objectives: e.currentTarget.value })}
                  placeholder="What is this season about?"
                />
              </label>

              <div className="rounded-[18px] border-2 border-slate-200 bg-white p-4 shadow-[0_4px_14px_rgba(15,23,42,0.05)]">
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className={planLabelCls}>Start date</span>
                    <input
                      type="date"
                      className={planInputCls}
                      value={planStart}
                      onChange={(e) => setPlanStart(e.target.value)}
                      onBlur={(e) => void saveDraft({ original_start_date: e.currentTarget.value || null })}
                    />
                  </label>
                  <label className="block">
                    <span className={planLabelCls}>Deadline</span>
                    <input
                      type="date"
                      className={planInputCls}
                      value={planDeadline}
                      onChange={(e) => setPlanDeadline(e.target.value)}
                      onBlur={(e) => void saveDraft({ original_end_date: e.currentTarget.value || null })}
                    />
                  </label>
                </div>
                <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <span className="text-[13px] font-bold text-slate-400">Duration</span>
                  <span className="font-display text-[13.5px] font-extrabold text-[#102243]">{durationLabel}</span>
                </div>
                <p className="mt-2 text-[12px] font-medium leading-relaxed text-slate-400">
                  Leave a date blank until you finalize it — nothing is invented.
                </p>
              </div>
            </div>

            <div className="mt-7 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-[16px] font-extrabold text-[#0b1b3a]">
                Daily commitments
              </h2>
              <p className="font-display text-[12.5px] font-extrabold tabular-nums text-slate-500">
                Total · {minutesLabel(editableTotal)} / day
              </p>
            </div>
            <p className="mt-1 text-[12.5px] font-medium text-slate-400">
              Adjust minutes and roles, or add/remove campaigns below. Changes save automatically.
            </p>

            <div className="mt-3.5 space-y-3">
              {planCampaigns.map((c) => (
                <article key={c.slug} className="rounded-[18px] border-2 border-slate-200 bg-white p-4 shadow-[0_4px_14px_rgba(15,23,42,0.05)]">
                  <div className="flex items-start gap-3">
                    <p className="min-w-0 flex-1 font-display text-[15.5px] font-extrabold leading-snug text-[#102243]">
                      {c.title}
                    </p>
                    <label className="shrink-0 text-right">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={15}
                        max={480}
                        step={15}
                        className="h-[44px] w-[76px] rounded-[12px] border-2 border-slate-300 bg-[#f8fafc] px-2 text-center font-display text-[15px] font-extrabold tabular-nums text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white"
                        value={c.plannedMinutes}
                        onChange={(e) => updatePlanCampaign(c.slug, { plannedMinutes: Number(e.target.value) })}
                        onBlur={() => updatePlanCampaign(c.slug, {}, true)}
                        aria-label={`${c.title} planned minutes per day`}
                      />
                      <span className="mt-1 block text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
                        Min / day
                      </span>
                    </label>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <div className="grid flex-1 grid-cols-2 gap-1 rounded-[12px] border-2 border-slate-200 bg-[#eef2f7] p-1" role="group" aria-label={`${c.title} role`}>
                      {(["primary", "continuous"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          aria-pressed={c.mode === mode}
                          onClick={() => updatePlanCampaign(c.slug, { mode }, true)}
                          className={`min-h-[38px] rounded-[9px] font-display text-[12.5px] font-extrabold capitalize transition ${
                            c.mode === mode
                              ? "bg-gradient-to-r from-[#2f6fed] to-[#2456e6] text-white shadow"
                              : "text-slate-500"
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={c.isCompulsory}
                      onClick={() => updatePlanCampaign(c.slug, { isCompulsory: !c.isCompulsory }, true)}
                      className={`flex min-h-[46px] shrink-0 items-center gap-2 rounded-[12px] border-2 px-3 font-display text-[12px] font-extrabold transition ${
                        c.isCompulsory
                          ? "border-[#9adbb5] bg-[#dcf5e3] text-[#12805c]"
                          : "border-slate-200 bg-white text-slate-400"
                      }`}
                    >
                      <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${c.isCompulsory ? "bg-[#12805c]" : "bg-slate-300"}`} />
                      Compulsory
                    </button>
                  </div>
                  <div className="mt-2 text-right">
                    <button
                      type="button"
                      disabled={planCampaigns.length <= 1}
                      onClick={() => void removePlanCampaign(c.slug)}
                      className="font-display text-[11.5px] font-extrabold text-slate-400 underline-offset-2 transition hover:text-rose-500 disabled:opacity-40"
                    >
                      Remove from daily plan
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {availableToAdd.length > 0 ? (
              <div className="mt-4 rounded-[18px] border-2 border-dashed border-slate-300 bg-white/60 p-4">
                <p className="font-display text-[13px] font-extrabold text-[#102243]">Add a daily commitment</p>
                <p className="mt-1 text-[12px] font-medium leading-relaxed text-slate-400">
                  Any campaign can join your daily plan. After adding, set its minutes, Primary/Continuous role, and Compulsory switch.
                </p>
                <div className="mt-3 space-y-2">
                  {availableToAdd.map((c) => (
                    <div key={c.id} className="flex items-center gap-3 rounded-[12px] bg-white px-3 py-2.5 shadow-[0_2px_8px_rgba(15,23,42,0.05)]">
                      <p className="min-w-0 flex-1 font-display text-[13.5px] font-extrabold text-[#102243]">{c.title}</p>
                      <button
                        type="button"
                        onClick={() => void addPlanCampaign(c.id)}
                        className="min-h-[36px] shrink-0 rounded-[10px] bg-[#e8f0fe] px-4 font-display text-[12px] font-extrabold text-[#2456e6] transition active:scale-[0.98]"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <p className="mt-5 rounded-[14px] border-2 border-slate-200 bg-white px-4 py-3 text-[12.5px] font-medium leading-relaxed text-slate-500">
              After you accept, this plan locks — no edits once you begin. Accepting
              starts the season only; today’s mission stays unstarted until you press
              Start on Today.
            </p>

            <div className="mt-6 flex gap-3">
              <button type="button" className={`${ghostBtn} px-5`} onClick={() => void goTo("roadmap")}>
                Back
              </button>
              <button type="button" className={`${primaryBtn} flex-1`} disabled={busy} onClick={() => void accept()}>
                {busy ? "Starting season…" : `Accept Plan & Start ${planName.split(" —")[0] || "Season 01"}`}
              </button>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
