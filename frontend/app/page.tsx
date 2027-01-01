"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import SiteHeader from "@/components/SiteHeader";
import { ElapsedLabel, IstClock, useIstNow } from "@/components/IstClock";
import { PageSplash } from "@/components/LoadingSkeleton";
import {
  ErrorInline,
  ErrorStateFull,
  ErrorStateSection,
  errorInfo,
  friendlyBody,
  friendlyTitle,
  type ErrorInfo,
} from "@/components/ErrorState";
import { clearUnsaved, readUnsaved, stashUnsaved } from "@/lib/unsaved";
import { DSA_TASKS } from "@/lib/dsaTasks";
import {
  ApiError,
  amendAttempt,
  completeSeason,
  deferRecovery,
  finishToday,
  getBacklog,
  getBootstrap,
  getPendingReconciliation,
  reconcileMission,
  startFocus,
  pauseFocus,
  resumeFocus,
  getUserSettings,
  getCommit45Progress,
  patchCommit45Day,
  getAiTopicsProgress,
  patchAiTopicCheck,
  startToday,
  submitAttempt,
  getMetricsOverview,
  type Commit45Progress,
  type MetricsOverview,
  type BacklogItemPayload,
  type CompletedSeason,
  type PendingMission,
  type TodayAssignment,
  type TodayPayload,
} from "@/lib/api";
import {
  checkDoneKey,
  checksFor,
  commSessionOfDay,
  COMM_STRUCTURE,
  currentAiTopic,
  currentHeroTask,
  dsaHint,
} from "@/lib/aiTopics";

/*
 * Page 1 — Today (Home), built to the reviewed reference (docs/design IMG-TODAY-01/02)
 * and docs/UI_UX.md §2. Behavioural rules: docs/RULEBOOK.md (LIFE-*, TIME-*).
 * Wired to the Ascend API (frontend/lib/api.ts): bootstrap loads today's mission,
 * Start/validation/finish are server mutations; no localStorage mission state.
 */

type CommitmentDef = {
  id: string;
  title: string;
  subtitle?: string;
  compulsory?: boolean;
  durationLabel: string;
  tint: string;
  iconColor: string;
  questions: string[];
  // Per-task effort tracking (from the API assignment payload).
  apiId?: string;
  campaignSlug?: string;
  plannedMinutes?: number | null;
  focusStartedAt?: string | null;
  focusPausedAt?: string | null;
  focusAccumulatedSeconds?: number;
  effortMinutes?: number | null;
  effortSource?: string | null;
};

/** DSA is identified by its backend slug ("dsa"); the static fallback uses id "dsa". */
function isDsaCommitment(c: CommitmentDef): boolean {
  return c.campaignSlug === "dsa" || c.id === "dsa";
}

const COMMITMENTS: CommitmentDef[] = [
  {
    id: "dsa",
    title: "DSA Mastery",
    subtitle: "2–3 questions",
    durationLabel: "2h",
    tint: "bg-[#e9f1fe]",
    iconColor: "text-[#2f6df6]",
    questions: [
      "Did you write or document what you learned?",
      "Did you practice it?",
      "Did you revise it?",
    ],
  },
  {
    id: "ai",
    title: "AI Engineering",
    durationLabel: "2h",
    tint: "bg-[#f1eafe]",
    iconColor: "text-[#7c4dff]",
    questions: [
      "Did you write or document what you learned?",
      "Did you practice it?",
      "Did you revise it?",
    ],
  },
  {
    id: "comm",
    title: "Communication",
    compulsory: true,
    durationLabel: "30m",
    tint: "bg-[#e4f7ec]",
    iconColor: "text-[#1faa59]",
    questions: [
      "Did you practice speaking aloud?",
      "Did you review your mistakes?",
      "Did you repeat the practice with improvement?",
    ],
  },
  {
    id: "aptitude",
    title: "Aptitude",
    subtitle: "Timed set",
    compulsory: true,
    durationLabel: "30m",
    tint: "bg-[#fff4e0]",
    iconColor: "text-[#b7791f]",
    questions: [
      "Did you attempt a timed aptitude set?",
      "Did you review your mistakes?",
      "Did you redo the wrong questions?",
    ],
  },
  {
    id: "career",
    title: "Career & Ship",
    subtitle: "Applications & evidence",
    durationLabel: "1h",
    tint: "bg-[#e6f4f4]",
    iconColor: "text-[#0f766e]",
    questions: [
      "Did you push today's code to GitHub (target 5 meaningful commits, floor 1)?",
      "Did you research openings or submit an application?",
      "Did you update your tracker and log evidence?",
    ],
  },
  {
    id: "project",
    title: "HeroRAG Build",
    subtitle: "Project Inventory",
    durationLabel: "90m",
    tint: "bg-[#fff1e6]",
    iconColor: "text-[#c2410c]",
    questions: [
      "Did you ship one HeroRAG ticket or fix?",
      "Did you measure or evaluate the change?",
      "Did you commit the code to GitHub?",
    ],
  },
];

/* Local commitment ids -> backend campaign slugs (and back). */
const SLUG_BY_COMMITMENT: Record<string, string> = {
  dsa: "dsa",
  ai: "ai-engineering",
  comm: "communication-leadership",
  aptitude: "core-cs-aptitude",
  career: "career-ship",
  project: "project-inventory",
};
const COMMITMENT_BY_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(SLUG_BY_COMMITMENT).map(([id, slug]) => [slug, id])
);

/* ---------- IST helpers (display only; instants stay absolute) ---------- */

function istParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h12",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    weekday: get("weekday"),
    day: get("day"),
    month: get("month"),
    year: get("year"),
    hour: get("hour"),
    minute: get("minute"),
    dayPeriod: get("dayPeriod").toUpperCase(),
    hour24: hour24FromParts(Number(get("hour")), get("dayPeriod")),
  };
}
function hour24FromParts(hour12: number, dayPeriod: string) {
  if (dayPeriod.toUpperCase() === "AM") return hour12 % 12;
  return (hour12 % 12) + 12;
}

function istDateLine(date: Date) {
  const p = istParts(date);
  return `${p.weekday}, ${p.day} ${p.month} ${p.year} · ${p.hour}:${p.minute} ${p.dayPeriod} IST`;
}
function istTimeLabel(date: Date) {
  const p = istParts(date);
  return `${p.hour}:${p.minute} ${p.dayPeriod} IST`;
}
function greetingFor(date: Date, name: string) {
  const h = istParts(date).hour24;
  const word =
    h >= 5 && h < 12
      ? "Good morning"
      : h >= 12 && h < 17
        ? "Good afternoon"
        : h >= 17 && h < 21
          ? "Good evening"
          : "Hello";
  return name ? `${word}, ${name}.` : `${word}.`;
}
function istDateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
function elapsedMinutes(fromIso: string, to: Date) {
  const ms = to.getTime() - new Date(fromIso).getTime();
  return Math.max(0, Math.floor(ms / 60000));
}
function formatElapsed(totalMinutes: number) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}
function formatPercent(validated: number, assigned: number) {
  if (assigned === 0) return "0%";
  const v = (validated / assigned) * 100;
  const rounded = Math.round(v * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

/* ---------- Icons (inline SVG, lucide-style strokes) ---------- */

const svgProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};
const MenuIcon = () => (
  <svg {...svgProps} className="h-[22px] w-[22px]"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
const BellIcon = () => (
  <svg {...svgProps} className="h-[22px] w-[22px]"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
);
const PlayIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M8 5.14v13.72c0 .8.87 1.3 1.56.88l10.5-6.86a1.03 1.03 0 0 0 0-1.76L9.56 4.26A1.03 1.03 0 0 0 8 5.14Z" /></svg>
);
const CodeIcon = () => (
  <svg {...svgProps} className="h-[22px] w-[22px]"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6" /></svg>
);
const LayersIcon = ({ className = "h-[22px] w-[22px]" }: { className?: string }) => (
  <svg {...svgProps} className={className}><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" /><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" /><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" /></svg>
);
const ChatIcon = () => (
  <svg {...svgProps} className="h-[22px] w-[22px]"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /><path d="M8 12h.01M12 12h.01M16 12h.01" /></svg>
);
const CalendarIcon = ({ className = "h-[22px] w-[22px]" }: { className?: string }) => (
  <svg {...svgProps} className={className}><path d="M8 2v4M16 2v4" /><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M3 10h18" /></svg>
);
const GridIcon = () => (
  <svg {...svgProps} className="h-[22px] w-[22px]"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
);
const BriefcaseIcon = () => (
  <svg {...svgProps} className="h-[22px] w-[22px]"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
);
const ChartIcon = () => (
  <svg {...svgProps} className="h-[22px] w-[22px]"><path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M7 15v-4M12 15V8M17 15v-7" /></svg>
);
const BookIcon = () => (
  <svg {...svgProps} className="h-[22px] w-[22px]"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
);
const CheckIcon = ({ className = "h-[18px] w-[18px]" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20 6 9 17l-5-5" /></svg>
);
const XIcon = () => (
  <svg {...svgProps} className="h-5 w-5"><path d="M18 6 6 18M6 6l12 12" /></svg>
);
const ICONS: Record<string, () => React.ReactNode> = {
  dsa: () => <CodeIcon />,
  ai: () => <LayersIcon />,
  comm: () => <ChatIcon />,
  aptitude: () => <ChartIcon />,
  career: () => <BriefcaseIcon />,
  project: () => <GridIcon />,
  recovery: () => <ChatIcon />,
};

/* ---------- Page ---------- */

export default function TodayPage() {
  const router = useRouter();
  const [seasonDay, setSeasonDay] = useState(1);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [finishedAt, setFinishedAt] = useState<string | null>(null);
  const [extraWork, setExtraWork] = useState<"yes" | "no" | "not-indicated">("not-indicated");
  const [validated, setValidated] = useState<Record<string, { yesCount: number }>>({});
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [bootstrapping, setBootstrapping] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<ErrorInfo | null>(null);
  const [seasonStartsOn, setSeasonStartsOn] = useState<string | null>(null);
  const [completedSeason, setCompletedSeason] = useState<CompletedSeason | null>(null);
  const [todayDate, setTodayDate] = useState<string | null>(null);
  const [pendingRecon, setPendingRecon] = useState<PendingMission[]>([]);
  const [reconChoices, setReconChoices] = useState<Record<string, string>>({});
  const [backlogItems, setBacklogItems] = useState<BacklogItemPayload[]>([]);
  const [showDefer, setShowDefer] = useState(false);
  const [deferReason, setDeferReason] = useState("");
  const [amendMode, setAmendMode] = useState(false);
  const [amendReason, setAmendReason] = useState("");
  const [effortOverride, setEffortOverride] = useState("");
  const [confirmCompleteSeason, setConfirmCompleteSeason] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [apiAssignmentIds, setApiAssignmentIds] = useState<Record<string, string>>({});
  const [apiAssignments, setApiAssignments] = useState<TodayAssignment[]>([]);
  const [apiCovered, setApiCovered] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [dsaTaskNum, setDsaTaskNum] = useState(1);
  const [commitmentStreak, setCommitmentStreak] = useState<number | null>(null);
  const [resolutionText, setResolutionText] = useState("");
  const [commit45, setCommit45] = useState<Commit45Progress | null>(null);
  const [commit45Busy, setCommit45Busy] = useState(false);
  const [aiDone, setAiDone] = useState<Set<string>>(new Set());
  const [aiBusyKey, setAiBusyKey] = useState<string | null>(null);
  const [activeEpisodes, setActiveEpisodes] = useState<MetricsOverview["active_episodes"]>([]);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const busyRef = useRef<string | null>(null);
  const [failedRetry, setFailedRetry] = useState<(() => void) | null>(null);
  const [modalError, setModalError] = useState<ErrorInfo | null>(null);
  const [submittingValidation, setSubmittingValidation] = useState(false);
  const pendingSubmitRef = useRef<boolean[] | null>(null);
  const [sideLoadError, setSideLoadError] = useState<string | null>(null);
  const [restoredNote, setRestoredNote] = useState(false);
  const [finishSavedOffline, setFinishSavedOffline] = useState(false);

  function setBusy(name: string | null) {
    busyRef.current = name;
    setBusyAction(name);
  }
  const [plannedTotalMinutes, setPlannedTotalMinutes] = useState(270);
  const [recoveryCommitment, setRecoveryCommitment] = useState<CommitmentDef | null>(null);
  const nowTick = useIstNow(15000);

  function applyToday(payload: TodayPayload, displayName?: string) {
    setStartedAt(payload.started_at);
    setFinishedAt(payload.finished_at);
    setExtraWork(
      payload.extra_work_status === "additional_practice" ? "yes" : "not-indicated"
    );
    if (payload.season_day) setSeasonDay(payload.season_day);
    setApiCovered(payload.covered_by_protection);
    setPlannedTotalMinutes(payload.planned_total_minutes);
    const ids: Record<string, string> = {};
    const nextValidated: Record<string, { yesCount: number }> = {};
    const nextFailed: Record<string, boolean> = {};
    let recovery: CommitmentDef | null = null;
    for (const a of payload.assignments) {
      if (a.assignment_kind === "recovery") {
        ids["recovery"] = a.id;
        const base = COMMITMENTS.find((c) => c.id === COMMITMENT_BY_SLUG[a.campaign_slug]);
        recovery = base
          ? {
              ...base,
              id: "recovery",
              title: `Recovery · ${a.campaign_title}`,
              durationLabel:
                a.planned_minutes != null
                  ? a.planned_minutes % 60 === 0
                    ? `${a.planned_minutes / 60}h`
                    : formatElapsed(a.planned_minutes)
                  : base.durationLabel,
              apiId: a.id,
              campaignSlug: a.campaign_slug,
              plannedMinutes: a.planned_minutes,
              focusStartedAt: a.focus_started_at,
              focusPausedAt: a.focus_paused_at ?? null,
              focusAccumulatedSeconds: a.focus_accumulated_seconds ?? 0,
              effortMinutes: a.effort_minutes,
              effortSource: a.effort_source,
            }
          : {
              id: "recovery",
              title: `Recovery · ${a.campaign_title}`,
              durationLabel:
                a.planned_minutes != null
                  ? a.planned_minutes % 60 === 0
                    ? `${a.planned_minutes / 60}h`
                    : formatElapsed(a.planned_minutes)
                  : "",
              apiId: a.id,
              campaignSlug: a.campaign_slug,
              plannedMinutes: a.planned_minutes,
              focusStartedAt: a.focus_started_at,
              focusPausedAt: a.focus_paused_at ?? null,
              focusAccumulatedSeconds: a.focus_accumulated_seconds ?? 0,
              effortMinutes: a.effort_minutes,
              effortSource: a.effort_source,
              tint: "bg-[#e9f1fe]",
              iconColor: "text-[#2f6df6]",
              questions: [
                "Did you write or document what you learned?",
                "Did you practice it?",
                "Did you revise it?",
              ],
            };
        if (a.status === "validated") nextValidated["recovery"] = { yesCount: a.pass_count };
        else if (a.failed_attempts > 0) nextFailed["recovery"] = true;
        continue;
      }
      const key = COMMITMENT_BY_SLUG[a.campaign_slug] ?? a.campaign_slug;
      ids[key] = a.id;
      if (a.status === "validated") nextValidated[key] = { yesCount: a.pass_count };
      else if (a.failed_attempts > 0) nextFailed[key] = true;
    }
    setApiAssignmentIds(ids);
    setApiAssignments(payload.assignments);
    setRecoveryCommitment(recovery);
    setValidated(nextValidated);
    setFailedIds(nextFailed);
    if (displayName) setProfileName(displayName.trim().split(/\s+/)[0] ?? "");
  }

  // Validation modal state
  const [activeId, setActiveId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [result, setResult] = useState<{ pass: boolean; yesCount: number } | null>(null);

  // Stash in-progress validation answers so a session-expiry redirect
  // resumes exactly here after re-login (device-local, cleared on submit).
  useEffect(() => {
    if (activeId && !result) {
      stashUnsaved("today-validation", {
        assignmentId: apiAssignmentIds[activeId],
        commitmentId: activeId,
        answers,
        step,
        amendMode,
        amendReason,
        effortOverride,
      });
    }
  }, [activeId, answers, step, amendMode, amendReason, effortOverride, result, apiAssignmentIds]);

  // Finish review + report modal
  const [showFinish, setShowFinish] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [finishExtraWork, setFinishExtraWork] = useState<"yes" | "no" | "not-indicated">("not-indicated");


  async function loadDsaSettings() {
    try {
      const s = await getUserSettings();
      setDsaTaskNum(s.dsa_current_task_num ?? 1);
      setResolutionText(s.resolution_text ?? "");
    } catch {
      // Defaults (lock off, Task 001) keep Today usable if settings fail.
    }
  }

  async function loadSideData() {
    try {
      const [pend, back] = await Promise.all([
        getPendingReconciliation(),
        getBacklog("outstanding", 20),
      ]);
      setPendingRecon(Array.isArray(pend.pending) ? pend.pending : []);
      setBacklogItems(Array.isArray(back.backlog) ? back.backlog : []);
      await loadDsaSettings();
      try {
        const m = await getMetricsOverview();
        setCommitmentStreak(m.commitment_streak?.current ?? 0);
        try {
          setCommit45(await getCommit45Progress());
        } catch {
          /* Commit45 card simply stays hidden */
        }
        try {
          const topics = await getAiTopicsProgress();
          setAiDone(new Set(Array.isArray(topics.done) ? topics.done : []));
        } catch {
          /* AI topic chips simply stay unticked */
        }
        setActiveEpisodes(Array.isArray(m.active_episodes) ? m.active_episodes : []);
      } catch {
        /* streak chip simply stays hidden; Today remains usable */
      }
      setSideLoadError(null);
    } catch (err) {
      setSideLoadError(errorInfo(err, "Reconciliation and backlog could not be loaded.").message);
    }
  }

  async function loadToday() {
    try {
        const boot = await getBootstrap();
        setBootstrapError(null);
      if (boot.onboarding && !boot.onboarding.completed) {
        // Backend is the startup router: first-ever opening goes to onboarding.
        router.replace("/onboarding");
      } else if (boot.today) {
        setTodayDate(boot.today.operational_date);
        applyToday(boot.today, boot.user.display_name);
        // Restore validation answers stashed before a session-expiry redirect.
        const stash = readUnsaved<{
          assignmentId?: string;
          commitmentId?: string;
          answers?: boolean[];
          step?: number;
          amendMode?: boolean;
          amendReason?: string;
          effortOverride?: string;
        }>("today-validation");
        if (stash?.assignmentId && stash.commitmentId) {
          const stillOpen = boot.today.assignments.some(
            (a) => a.id === stash.assignmentId && a.status !== "validated"
          );
          if (stillOpen) {
            setActiveId(stash.commitmentId);
            setAnswers(Array.isArray(stash.answers) ? stash.answers : []);
            setStep(typeof stash.step === "number" ? Math.min(2, stash.step) : 0);
            setAmendMode(Boolean(stash.amendMode));
            setAmendReason(stash.amendReason ?? "");
            setEffortOverride(stash.effortOverride ?? "");
            setRestoredNote(true);
          } else {
            clearUnsaved("today-validation");
          }
        }
        await loadSideData();
      } else if (boot.completed_season) {
        setCompletedSeason(boot.completed_season);
        if (boot.user.display_name) {
          setProfileName(boot.user.display_name.trim().split(/\s+/)[0] ?? "");
        }
      } else if (boot.onboarding?.season?.activation_date) {
        setSeasonStartsOn(boot.onboarding.season.activation_date);
        if (boot.user.display_name) {
          setProfileName(boot.user.display_name.trim().split(/\s+/)[0] ?? "");
        }
      } else {
        // Unexpected empty bootstrap: never fall through to fake defaults.
        setBootstrapError({
          status: 200,
          kind: "server",
          message: "The server returned no mission, season, or onboarding state.",
        });
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/login");
        } else {
          setBootstrapError(
            errorInfo(err, "Could not load today's mission from the server.")
          );
        }
    } finally {
      setBootstrapping(false);
    }
  }

  useEffect(() => {
    void loadToday();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  async function reconcileOne(mission: PendingMission) {
    const dispositions = mission.assignments
      .filter((a) => a.status !== "validated")
      .map((a) => ({ assignment_id: a.id, disposition: reconChoices[a.id] ?? "missed" }));
    if (busyRef.current) return;
    setBusy("reconcile");
    try {
      await reconcileMission(mission.mission_id, dispositions);
      setApiError(null);
      setFailedRetry(null);
      await loadToday();
    } catch (err) {
      setApiError(errorInfo(err, "Reconciliation failed.").message);
      setFailedRetry(() => () => void reconcileOne(mission));
    } finally {
      setBusy(null);
    }
  }

  async function saveDeferral() {
    if (!deferReason.trim()) {
      setApiError("Add a short reason to defer this recovery.");
      return;
    }
    if (busyRef.current) return;
    setBusy("defer");
    try {
      await deferRecovery(deferReason.trim());
      setShowDefer(false);
      setDeferReason("");
      setApiError(null);
      setFailedRetry(null);
      await loadToday();
    } catch (err) {
      setApiError(errorInfo(err, "Could not defer recovery.").message);
      setFailedRetry(() => () => void saveDeferral());
    } finally {
      setBusy(null);
    }
  }

  async function beginFocus(c: CommitmentDef) {
    if (!c.apiId || busyRef.current) return;
    setBusy(`focus:${c.apiId}`);
    try {
      await startFocus(c.apiId);
      setFailedRetry(null);
      await loadToday();
    } catch (err) {
      setApiError(errorInfo(err, "Could not start the focus timer.").message);
      setFailedRetry(() => () => void beginFocus(c));
    } finally {
      setBusy(null);
    }
  }

  async function toggleFocusPause(c: CommitmentDef) {
    if (!c.apiId || busyRef.current) return;
    const paused = Boolean(c.focusPausedAt);
    setBusy(`focuspause:${c.apiId}`);
    try {
      if (paused) await resumeFocus(c.apiId);
      else await pauseFocus(c.apiId);
      setFailedRetry(null);
      await loadToday();
    } catch (err) {
      setApiError(
        errorInfo(err, paused ? "Could not resume the focus timer." : "Could not pause the focus timer.").message
      );
      setFailedRetry(() => () => void toggleFocusPause(c));
    } finally {
      setBusy(null);
    }
  }

  async function completeSeasonNow() {
    if (busyRef.current) return;
    setBusy("complete-season");
    try {
      await completeSeason();
      setConfirmCompleteSeason(false);
      setFailedRetry(null);
      setBootstrapping(true);
      await loadToday();
    } catch (err) {
      setApiError(errorInfo(err, "Could not complete the season.").message);
      setFailedRetry(() => () => void completeSeasonNow());
    } finally {
      setBusy(null);
    }
  }

  // Commitments are driven by the server assignment payload, not the static
  // three: known slugs reuse their canonical definition (questions/icon),
  // unknown slugs (future seasons) get a generic definition. Duration labels
  // come from each assignment's planned minutes when present.
  const coreCommitments: CommitmentDef[] = apiAssignments
    .filter((a) => a.assignment_kind !== "recovery")
    .map((a) => {
      const cid = COMMITMENT_BY_SLUG[a.campaign_slug];
      const base = cid ? COMMITMENTS.find((c) => c.id === cid) : undefined;
      const durationLabel =
        a.planned_minutes != null
          ? a.planned_minutes % 60 === 0
            ? `${a.planned_minutes / 60}h`
            : formatElapsed(a.planned_minutes)
          : (base?.durationLabel ?? "");
      if (base) {
        return {
          ...base,
          durationLabel,
          apiId: a.id,
          campaignSlug: a.campaign_slug,
          plannedMinutes: a.planned_minutes,
          focusStartedAt: a.focus_started_at,
          focusPausedAt: a.focus_paused_at ?? null,
          focusAccumulatedSeconds: a.focus_accumulated_seconds ?? 0,
          effortMinutes: a.effort_minutes,
          effortSource: a.effort_source,
        };
      }
      return {
        id: a.campaign_slug,
        title: a.campaign_title,
        durationLabel,
        apiId: a.id,
        campaignSlug: a.campaign_slug,
        plannedMinutes: a.planned_minutes,
        focusStartedAt: a.focus_started_at,
        focusPausedAt: a.focus_paused_at ?? null,
        focusAccumulatedSeconds: a.focus_accumulated_seconds ?? 0,
        effortMinutes: a.effort_minutes,
        effortSource: a.effort_source,
        tint: "bg-[#e9f1fe]",
        iconColor: "text-[#2f6df6]",
        questions: [
          "Did you write or document what you learned?",
          "Did you practice it?",
          "Did you revise it?",
        ],
      };
    });
  const commitments = [
    ...(coreCommitments.length > 0 ? coreCommitments : COMMITMENTS),
    ...(recoveryCommitment ? [recoveryCommitment] : []),
  ];
  const assigned = commitments.length;
  const validatedCount = Object.keys(validated).length;
  const allValidated = validatedCount === assigned;
  const isFinished = finishedAt !== null;
  const isStarted = startedAt !== null || isFinished;
  const percent = formatPercent(validatedCount, assigned);
  const outcome = isFinished
    ? validatedCount === assigned
      ? "Fully fulfilled"
      : validatedCount === 0
        ? "Zero validated"
        : "Partially fulfilled"
    : null;

  const protectedToday = apiCovered;

  const dsaPending = commitments.some((c) => isDsaCommitment(c) && !validated[c.id]);

  // Panic layer v1 (owner triggers 2026-12-30): visible streak, midnight
  // deadline escalation, and DSA pace race to the Mar 31 placement target.
  const istNowParts = nowTick ? istParts(nowTick) : null;
  const istHour = istNowParts?.hour24 ?? 9;
  const istMinute = Number(istNowParts?.minute ?? 0);
  const minsToMidnight = Math.max(0, (23 - istHour) * 60 + (59 - istMinute) + 1);
  const hrsLeftLabel =
    minsToMidnight >= 60
      ? `${Math.floor(minsToMidnight / 60)}h${minsToMidnight % 60 ? ` ${minsToMidnight % 60}m` : ""}`
      : `${minsToMidnight}m`;
  const panicTier: "calm" | "risk" | "danger" | "critical" | null =
    isFinished || protectedToday || allValidated
      ? null
      : istHour >= 22
        ? "critical"
        : istHour >= 20
          ? "danger"
          : istHour >= 17
            ? "risk"
            : "calm";
  const [raceY, raceM, raceD] = nowTick
    ? istDateKey(nowTick).split("-").map(Number)
    : [2026, 12, 30];
  const raceDaysLeft = Math.max(
    0,
    Math.ceil((Date.UTC(2027, 2, 31) - Date.UTC(raceY, raceM - 1, raceD)) / 86400000)
  );
  const dsaRemaining = Math.max(0, 201 - dsaTaskNum);
  // Pace denominator = remaining DSA-scheduled days (Mon-Sat), not calendar days.
  const raceDsaDays = (() => {
    let count = 0;
    const end = Date.UTC(2027, 2, 31);
    for (let t = Date.UTC(raceY, raceM - 1, raceD); t <= end; t += 86400000) {
      if (new Date(t).getUTCDay() !== 0) count += 1;
    }
    return count;
  })();
  const racePace = raceDsaDays > 0 ? (dsaRemaining / raceDsaDays).toFixed(1) : null;
  const isJan1 = raceY === 2027 && raceM === 1 && raceD === 1;
  const showBedNudge = !startedAt && !isFinished && !protectedToday && istHour >= 10 && istHour < 13;
  const streakLabel = commitmentStreak ? `${commitmentStreak}-day streak` : "No streak yet";
  const panicTitle =
    panicTier === "critical"
      ? `🔥 ${streakLabel} ends at midnight. Validate DSA by 23:00, or accept the loss and sleep.`
      : panicTier === "danger"
        ? `🚨 ${streakLabel} dies at midnight. ${hrsLeftLabel} left. DSA first.`
        : panicTier === "risk"
          ? `⚠️ Streak at risk. ${dsaPending ? "DSA not validated yet." : "Commitments pending."} Deadline in ${hrsLeftLabel}.`
          : isJan1
            ? `🎉 Placement sprint begins today. ${streakLabel}.`
            : `🔥 ${streakLabel}. ${dsaPending ? "DSA pending today." : "Finish today's commitments."}`;
  const panicBoxCls =
    panicTier === "critical"
      ? "border-rose-400 bg-rose-600"
      : panicTier === "danger"
        ? "border-rose-300 bg-rose-50"
        : panicTier === "risk"
          ? "border-amber-300 bg-amber-50"
          : "border-orange-200 bg-orange-50";
  const panicTitleCls =
    panicTier === "critical"
      ? "text-white"
      : panicTier === "danger"
        ? "text-rose-700"
        : panicTier === "risk"
          ? "text-amber-800"
          : "text-orange-700";
  const panicSubCls = panicTier === "critical" ? "text-rose-100" : "text-slate-600";
  const fakeSafeDsa = commitments.find(
    (c) => isDsaCommitment(c) && validated[c.id] && c.effortMinutes != null && c.effortMinutes < 25
  );

  const commit45TodayRow = todayDate
    ? commit45?.days.find((d) => d.day === todayDate)
    : undefined;
  const commit45Self = commit45TodayRow?.self_count ?? 0;
  const commit45Learned = commit45TodayRow?.learned_count ?? 0;
  const commit45DayNum =
    todayDate && commit45
      ? Math.floor(
          (Date.parse(`${todayDate}T00:00:00Z`) - Date.parse(`${commit45.start}T00:00:00Z`)) / 86400000
        ) + 1
      : null;

  async function adjustCommit45(kind: "self" | "learned", delta: number) {
    if (!todayDate || !commit45 || commit45Busy) return;
    const nextSelf = kind === "self" ? commit45Self + delta : commit45Self;
    const nextLearned = kind === "learned" ? commit45Learned + delta : commit45Learned;
    if (nextSelf < 0 || nextLearned < 0 || nextSelf > 4 || nextLearned > 4) return;
    if (nextSelf + nextLearned > 4) return;
    const optimistic: Commit45Progress = {
      ...commit45,
      solved_self: commit45.solved_self + (nextSelf - commit45Self),
      learned: commit45.learned + (nextLearned - commit45Learned),
      total_done: commit45.total_done + (nextSelf + nextLearned - commit45Self - commit45Learned),
      days: [
        ...commit45.days.filter((d) => d.day !== todayDate),
        { day: todayDate, self_count: nextSelf, learned_count: nextLearned },
      ],
    };
    setCommit45(optimistic);
    setCommit45Busy(true);
    try {
      setCommit45(await patchCommit45Day(todayDate, nextSelf, nextLearned));
      setApiError(null);
    } catch (err) {
      setApiError(errorInfo(err, "Could not save Commit45 ticks.").message);
      try {
        setCommit45(await getCommit45Progress());
      } catch {
        /* keep optimistic state */
      }
    } finally {
      setCommit45Busy(false);
    }
  }

  const aiTopic = currentAiTopic(aiDone);
  const heroTask = currentHeroTask(aiDone);

  async function toggleAiCheck(topicKey: string, checkLabel: string) {
    const doneKey = checkDoneKey(topicKey, checkLabel);
    if (aiBusyKey) return;
    const nextDone = !aiDone.has(doneKey);
    const optimistic = new Set(aiDone);
    if (nextDone) optimistic.add(doneKey);
    else optimistic.delete(doneKey);
    setAiDone(optimistic);
    setAiBusyKey(doneKey);
    try {
      const saved = await patchAiTopicCheck(topicKey, checkLabel.toLowerCase(), nextDone);
      setAiDone(new Set(saved.done));
      setApiError(null);
    } catch (err) {
      setAiDone(aiDone);
      setApiError(errorInfo(err, "Could not save the topic check.").message);
    } finally {
      setAiBusyKey(null);
    }
  }

  const incompleteNames = commitments.filter((c) => !validated[c.id]).map((c) => c.title);
  const incompleteText =
    incompleteNames.length === 1
      ? `${incompleteNames[0]} is incomplete.`
      : `${incompleteNames.slice(0, -1).join(", ")}${incompleteNames.length > 2 ? "," : ""} and ${incompleteNames[incompleteNames.length - 1]} are incomplete.`;

  const active = commitments.find((c) => c.id === activeId) ?? null;

  // Browser/device Back handling: each modal layer pushes one history
  // sentinel; Back (popstate) dismisses the top layer instead of leaving.
  type ModalLayer = "validation" | "finish" | "report";
  const modalLayer: ModalLayer | null = showReport
    ? "report"
    : showFinish
      ? "finish"
      : activeId
        ? "validation"
        : null;
  const modalLayerRef = useRef<ModalLayer | null>(null);
  useEffect(() => {
    modalLayerRef.current = modalLayer;
  }, [modalLayer]);

  function dismissTopModal() {
    const layer = modalLayerRef.current;
    if (layer === "report") {
      setShowReport(false);
    } else if (layer === "finish") {
      setShowFinish(false);
    } else if (layer === "validation") {
      setActiveId(null);
      setStep(0);
      setAnswers([]);
      setResult(null);
      setEffortOverride("");
    }
    modalLayerRef.current = null;
  }

  useEffect(() => {
    const onPopState = () => {
      if (modalLayerRef.current) dismissTopModal();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pushModalHistory() {
    try {
      if (!window.history.state?.ascendModal) {
        window.history.pushState({ ascendModal: true }, "");
      }
    } catch {
      /* history unavailable — modal still works without Back trapping */
    }
  }

  function requestCloseTop() {
    try {
      if (window.history.state?.ascendModal) {
        router.back();
        return;
      }
    } catch {
      /* fall through to direct close */
    }
    dismissTopModal();
  }

  function openValidation(id: string) {
    if (!startedAt || finishedAt || validated[id]) return;
    setAmendMode(false);
    setAmendReason("");
    setEffortOverride("");
    setActiveId(id);
    setStep(0);
    setAnswers([]);
    setResult(null);
    pushModalHistory();
  }
  function openAmendment(id: string) {
    if (!startedAt || finishedAt || !validated[id]) return;
    setAmendMode(true);
    setAmendReason("");
    setEffortOverride("");
    setActiveId(id);
    setStep(0);
    setAnswers([]);
    setResult(null);
    pushModalHistory();
  }
  async function answer(value: boolean) {
    if (!active || submittingValidation) return;
    const next = [...answers, value];
    if (step < 2) {
      setAnswers(next);
      setStep(step + 1);
      return;
    }
    await submitAnswers(next);
  }

  async function submitAnswers(next: boolean[]) {
    if (!active || submittingValidation) return;
    const assignmentId = apiAssignmentIds[active.id];
    if (!assignmentId) {
      setModalError({
        status: 0,
        kind: "http",
        message: "Assignment is not available yet. Reload the page and try again.",
      });
      return;
    }
    if (amendMode && !amendReason.trim()) {
      setModalError({
        status: 0,
        kind: "validation",
        message: "Add a short reason for this amendment before answering.",
      });
      return;
    }
    let overrideMinutes: number | undefined;
    if (!amendMode && effortOverride.trim() !== "") {
      const parsed = Number(effortOverride);
      if (!Number.isInteger(parsed) || parsed < 0 || parsed > 1440) {
        setModalError({
          status: 0,
          kind: "validation",
          message:
            "Actual study time must be whole minutes between 0 and 1440, or leave it blank to use the timer.",
        });
        return;
      }
      overrideMinutes = parsed;
    }
    pendingSubmitRef.current = next;
    setSubmittingValidation(true);
    setModalError(null);
    try {
      const res = amendMode
        ? await amendAttempt(assignmentId, next, amendReason.trim())
        : await submitAttempt(assignmentId, next, overrideMinutes);
      pendingSubmitRef.current = null;
      clearUnsaved("today-validation");
      setApiError(null);
      setFailedRetry(null);
      setResult({ pass: res.passed, yesCount: res.pass_count });
      if (res.passed) {
        setValidated((v) => ({ ...v, [active.id]: { yesCount: res.pass_count } }));
        setFailedIds((f) => ({ ...f, [active.id]: false }));
      } else {
        setFailedIds((f) => ({ ...f, [active.id]: true }));
        if (amendMode) {
          setValidated((v) => {
            const nextValidated = { ...v };
            delete nextValidated[active.id];
            return nextValidated;
          });
        }
      }
    } catch (err) {
      // Transport/server failure is NOT a failed validation: keep the modal
      // open with an in-modal error and a retry of the same answers.
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/login");
        return;
      }
      setModalError(errorInfo(err, "Validation could not be saved."));
    } finally {
      setSubmittingValidation(false);
    }
  }
  function closeValidation() {
    setAmendMode(false);
    setAmendReason("");
    setEffortOverride("");
    setModalError(null);
    clearUnsaved("today-validation");
    requestCloseTop();
  }

  function openFinish() {
    setFinishExtraWork(extraWork);
    setModalError(null);
    setShowFinish(true);
    pushModalHistory();
  }

  function openReport() {
    setShowReport(true);
    pushModalHistory();
  }

  async function startMission() {
    if (startedAt || finishedAt || busyRef.current) return;
    setBusy("start");
    try {
      const payload = await startToday();
      setApiError(null);
      setFailedRetry(null);
      applyToday(payload);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/login");
      } else {
        setApiError(errorInfo(err, "Could not start today's mission.").message);
        setFailedRetry(() => () => void startMission());
      }
    } finally {
      setBusy(null);
    }
  }
  async function confirmFinish() {
    if (busyRef.current) return;
    setBusy("finish");
    try {
      const extra = finishExtraWork === "yes" ? "additional_practice" : "not_indicated";
      await finishToday(extra, true);
      setApiError(null);
      setFailedRetry(null);
      const boot = await getBootstrap().catch(() => null);
      if (boot?.today) {
        applyToday(boot.today, boot.user.display_name);
        setFinishSavedOffline(false);
      } else {
        // Finish is saved server-side; only the reload failed. Show the
        // report from local state with an honest note instead of nothing.
        setFinishedAt(new Date().toISOString());
        setFinishSavedOffline(true);
      }
      setExtraWork(finishExtraWork);
      setShowFinish(false);
      setShowReport(true);
      pushModalHistory();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/login");
      } else {
        setModalError(errorInfo(err, "Could not finish the mission."));
        setFailedRetry(() => () => void confirmFinish());
      }
    } finally {
      setBusy(null);
    }
  }

  const statePill = isFinished
    ? { label: "Finished", classes: "bg-[#e8f0fe] text-[#2456e6]" }
    : startedAt
      ? { label: "In progress", classes: "bg-[#e7f8ec] text-[#14804a]" }
      : { label: "Not started", classes: "bg-[#eef2f7] text-slate-600" };

  if (bootstrapping) {
    return <PageSplash label="Loading today" />;
  }

  if (bootstrapError) {
    return (
      <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
        <div className="ascend-bg-pattern relative flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
          <SiteHeader />
          <ErrorStateFull
            info={bootstrapError}
            title={bootstrapError.status === 0 || bootstrapError.kind === "network" || bootstrapError.kind === "timeout" ? friendlyTitle(bootstrapError) : "Couldn't load today"}
            body={friendlyBody(bootstrapError)}
            onRetry={() => {
              setBootstrapping(true);
              setBootstrapError(null);
              void loadToday();
            }}
          />
          <BottomNav active="Today" />
        </div>
      </div>
    );
  }

  if (seasonStartsOn) {
    return (
      <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
        <div className="ascend-bg-pattern relative flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
          <SiteHeader />
          <main className="flex flex-1 flex-col items-center justify-center px-5 pb-24 text-center">
            <p className="font-display text-[11.5px] font-extrabold uppercase tracking-[0.09em] text-[#2456e6]">
              Season accepted
            </p>
            <h1 className="mt-2 font-display text-[26px] font-extrabold leading-tight text-[#0b1b3a]">
              Season 01 starts on {seasonStartsOn}
            </h1>
            <p className="mt-3 max-w-[320px] text-[14px] font-medium leading-relaxed text-slate-500">
              Your first mission unlocks on the start date{profileName ? `, ${profileName}` : ""}.
              Until then, everything stays saved exactly as you planned it.
            </p>
          </main>
          <BottomNav active="Today" />
        </div>
      </div>
    );
  }

  if (completedSeason) {
    const stats = [
      { label: "Eligible days", value: String(completedSeason.eligible_days) },
      { label: "Missions finished", value: String(completedSeason.missions_finished) },
      { label: "Fully fulfilled", value: String(completedSeason.fully_fulfilled) },
      { label: "Validated commitments", value: String(completedSeason.validated_commitments) },
    ];
    return (
      <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
        <div className="ascend-bg-pattern relative flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
          <SiteHeader />
          <main className="flex flex-1 flex-col px-5 pb-32 pt-8">
            <p className="font-display text-[11.5px] font-extrabold uppercase tracking-[0.09em] text-[#2456e6]">
              Season complete
            </p>
            <h1 className="mt-2 font-display text-[26px] font-extrabold leading-tight text-[#0b1b3a]">
              {completedSeason.name}
            </h1>
            <p className="mt-2 text-[14px] font-medium leading-relaxed text-slate-500">
              {completedSeason.activation_date} → {completedSeason.completion_date}
              {profileName ? `. Well done, ${profileName}.` : "."}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {stats.map((s) => (
                <div key={s.label} className="rounded-[18px] border-2 border-slate-200 bg-white p-4 shadow-[0_4px_14px_rgba(15,23,42,0.05)]">
                  <p className="font-display text-[24px] font-extrabold tabular-nums text-[#102243]">{s.value}</p>
                  <p className="mt-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">{s.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-center text-[12.5px] font-medium text-slate-400">
              Partially fulfilled {completedSeason.partially_fulfilled} · Zero validated {completedSeason.zero_validated}
            </p>
            <p className="mt-6 rounded-[16px] border-2 border-[#c7dbff] bg-[#eef3ff] px-4 py-3 text-[13px] font-semibold leading-relaxed text-[#2456e6]">
              Your next season is drafted from this plan. Review and edit it, then
              accept to begin, exactly like Season 01.
            </p>
            <button
              type="button"
              onClick={() => router.push("/onboarding")}
              className="mt-6 min-h-[54px] w-full rounded-[15px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] font-display text-[15.5px] font-extrabold text-white shadow-[0_10px_22px_rgba(36,86,230,0.35)] active:scale-[0.99]"
            >
              Review next season
            </button>
          </main>
          <BottomNav active="Today" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <div className="ascend-bg-pattern relative flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        <SiteHeader />
        <main className="flex-1 px-5 pb-32">
          {protectedToday ? (
            <div className="mt-4 flex items-start gap-3 rounded-[18px] border-2 border-[#8fd0a8] bg-gradient-to-br from-[#eefaf1] to-white p-3.5 shadow-[0_8px_22px_rgba(20,128,74,0.12)]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border-2 border-white bg-[#dcf5e3] text-[18px] shadow-sm" aria-hidden>🛡️</span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[15px] font-extrabold leading-[1.3] text-[#12805c]">
                  Protected today
                </p>
                <p className="mt-0.5 text-[12.5px] font-medium leading-[1.45] text-slate-500">
                  Excused today.
                  {isFinished
                    ? "Today’s mission is finished. Protection stays on record."
                    : startedAt
                      ? "Excused today. You may continue voluntarily."
                      : <>No mandatory mission today. Voluntary learning can go in your{" "}
                        <a href="/journal" className="font-bold text-[#2456e6] underline underline-offset-2">Journal</a>.
                      </>}
                </p>
              </div>
            </div>
          ) : null}

          {/* Date / greeting / season — clock isolated in IstClock so ticks
              don't re-render this whole page. */}
          <IstClock name={profileName} />
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <span className="text-[15px] font-semibold text-slate-500">Season 01</span>
            <span className="day-pill-glow inline-flex items-center rounded-full bg-gradient-to-r from-[#2f6fed] to-[#7c4dff] px-3 py-[3px] font-display text-[12px] font-extrabold tracking-wide text-white ring-1 ring-white/60">
              Day {seasonDay}
            </span>
            {commitmentStreak !== null ? (
              <span
                className={`inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-[3px] font-display text-[12px] font-extrabold tabular-nums ${
                  panicTier === "critical" || panicTier === "danger"
                    ? "border-rose-300 bg-rose-50 text-rose-600"
                    : panicTier === "risk"
                      ? "border-amber-300 bg-amber-50 text-amber-700"
                      : "border-orange-200 bg-orange-50 text-orange-600"
                }`}
              >
                🔥 {commitmentStreak}d streak{protectedToday ? " · paused" : ""}
              </span>
            ) : null}
          </div>

          {resolutionText.trim() ? (
            <p className="mt-2.5 text-[13px] font-semibold italic leading-snug text-violet-700">
              🎆 {resolutionText}
            </p>
          ) : null}

          <hr className="mt-6 border-t-2 border-slate-200" />

          {/* Mission summary */}
          <div className="mt-5 rounded-[24px] bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 p-[1.5px] shadow-[0_10px_28px_rgba(36,86,230,0.15)]">
          <section className="rounded-[22.5px] bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-extrabold leading-[1.25] tracking-[-0.01em] text-[#0b1b3a]">Today’s mission</h2>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12.5px] font-bold shadow-xs ${statePill.classes}`}>
                {startedAt && !isFinished ? <span className="h-1.5 w-1.5 rounded-full bg-[#22a06b]" /> : null}
                {statePill.label}
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-[14px] border border-slate-200/70 bg-gradient-to-br from-slate-50 to-white px-3.5 py-2.5">
                <p style={{ fontFamily: "var(--font-mono-task), monospace" }} className="text-[23px] font-extrabold tabular-nums leading-[1.15] tracking-[-0.02em] text-[#0b1b3a]">{formatElapsed(plannedTotalMinutes)}</p>
                <p className="mt-1 text-[10px] font-bold uppercase leading-[1.3] tracking-[0.09em] text-slate-400">Planned effort</p>
              </div>
              <div className="rounded-[14px] border border-blue-100/80 bg-gradient-to-br from-blue-50/50 to-white px-3.5 py-2.5">
                <p style={{ fontFamily: "var(--font-mono-task), monospace" }} className="text-[23px] font-extrabold tabular-nums leading-[1.15] tracking-[-0.02em] text-[#0b1b3a]">
                  {validatedCount}/{assigned}
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase leading-[1.3] tracking-[0.09em] text-slate-400">Commitments</p>
              </div>
            </div>

            <div className="mt-3.5 flex items-center gap-3">
              <div
                role="progressbar"
                aria-valuenow={assigned ? Math.round((validatedCount / assigned) * 100) : 0}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Daily commitment fulfilment"
                className="h-[10px] flex-1 overflow-hidden rounded-full border border-slate-200 bg-[#dfe8f5]"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2f6fed] to-[#6d7cff] shadow-[0_0_8px_rgba(47,111,237,0.65)] transition-all duration-500"
                  style={{ width: `${assigned ? (validatedCount / assigned) * 100 : 0}%` }}
                />
              </div>
              <span className="whitespace-nowrap font-display text-[12.5px] font-extrabold tabular-nums text-slate-600">{percent} complete</span>
            </div>
            {outcome ? (
              <p className="mt-2 text-[13px] font-semibold text-[#2456e6]">{outcome}</p>
            ) : null}
            {(!panicTier || panicTier === "calm") && !isFinished && !protectedToday ? (
              <p className="mt-3 rounded-[10px] bg-slate-50 px-3 py-2 text-[12px] font-semibold text-slate-500">
                🏁 {raceDaysLeft} days to Mar 31 · {dsaRemaining} DSA tasks left · pace ~{racePace}/day
              </p>
            ) : null}
            {showBedNudge ? (
              <p className="mt-1.5 text-[12px] font-semibold text-amber-700">
                🛏️ Bath first, then desk. Sleepy? 20-min sofa nap with alarm, never the bed.
              </p>
            ) : null}
            {panicTier && panicTier !== "calm" ? (
              <div aria-live="polite" className={`mt-4 rounded-[16px] border-2 px-4 py-3.5 ${panicBoxCls}`}>
                <p className={`font-display text-[14px] font-extrabold leading-snug ${panicTitleCls}`}>{panicTitle}</p>
                <p className={`mt-1 text-[12.5px] font-semibold leading-relaxed ${panicSubCls}`}>
                  🏁 {raceDaysLeft} days to Mar 31 ({raceDsaDays} DSA days) · {dsaRemaining} DSA tasks left · pace needed ~{racePace}/day
                  {commitmentStreak === 0 ? " · finish today fully to start your streak" : ""}
                </p>
              </div>
            ) : null}
            {commit45 && commit45DayNum !== null && commit45DayNum >= 1 && commit45DayNum <= 45 ? (
              <details className="mt-3 rounded-[14px] border border-orange-200/80 bg-orange-50/70 px-3.5 py-2.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 whitespace-nowrap text-[12px] font-bold text-orange-900">
                  <span>🏃 Commit45 · Day {commit45DayNum}/45</span>
                  <span className="shrink-0 font-display text-[11.5px] font-extrabold tabular-nums text-orange-700">
                    {commit45.total_done}/180 · log ▾
                  </span>
                </summary>
                <div className="mt-2.5 border-t border-orange-200/60 pt-2">
                  {(
                    [
                      ["self", "✓ Solved myself", commit45Self],
                      ["learned", "↺ Learned (video + rewrite)", commit45Learned],
                    ] as const
                  ).map(([kind, label, value]) => (
                    <div key={kind} className="mt-2 flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-slate-700">{label}</span>
                      <span className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`One less ${label}`}
                          disabled={commit45Busy || value <= 0}
                          onClick={() => void adjustCommit45(kind, -1)}
                          className="grid h-9 w-9 place-items-center rounded-xl border border-orange-300 bg-white font-display text-[16px] font-extrabold text-orange-700 disabled:opacity-40"
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-display text-[14px] font-extrabold tabular-nums text-[#102243]">
                          {value}
                        </span>
                        <button
                          type="button"
                          aria-label={`One more ${label}`}
                          disabled={commit45Busy || commit45Self + commit45Learned >= 4}
                          onClick={() => void adjustCommit45(kind, 1)}
                          className="grid h-9 w-9 place-items-center rounded-xl border border-orange-300 bg-white font-display text-[16px] font-extrabold text-orange-700 disabled:opacity-40"
                        >
                          +
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            ) : null}
            {fakeSafeDsa && !isFinished ? (
              <div className="mt-4 rounded-[14px] border-2 border-amber-200 bg-[#fff9ec] px-4 py-3">
                <p className="text-[12.5px] font-bold leading-relaxed text-amber-800">
                  ⚠️ DSA validated on {fakeSafeDsa.effortMinutes}m focus. Sprint minimum is 25m. The streak counts it, but you know it was light.
                </p>
              </div>
            ) : null}
            {activeEpisodes.length > 0 ? (
              <details className="mt-2.5 rounded-[14px] border border-amber-200/80 bg-[#fffaf0] px-3.5 py-2.5">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[12.5px] font-bold text-amber-900">
                  <span>⚠️ {activeEpisodes.length} active accountability {activeEpisodes.length === 1 ? "notice" : "notices"}</span>
                  <span className="text-[11.5px] font-semibold text-amber-700">details ▾</span>
                </summary>
                <div className="mt-2 space-y-1 border-t border-amber-200/60 pt-2">
                  {activeEpisodes.map((ep) => {
                    const label =
                      ({ warning: "Warning", accountability: "Accountability", checkpoint_recovery: "Checkpoint Recovery" } as Record<string, string>)[
                        ep.trigger_type
                      ] ?? ep.trigger_type;
                    const req = ep.required_consecutive_fully_fulfilled ?? 0;
                    const progress = Math.min(commitmentStreak ?? 0, req);
                    const remaining = Math.max(0, req - progress);
                    return (
                      <p key={ep.id} className="text-[12px] font-semibold leading-snug text-amber-900">
                        • {label}: {progress} of {req} clean day{req === 1 ? "" : "s"} done.{" "}
                        {remaining === 0
                          ? "done!"
                          : remaining === 1
                            ? "finish fully today to turn it off."
                            : `${remaining} more fully-finished days to turn it off (today counts).`}
                      </p>
                    );
                  })}
                </div>
              </details>
            ) : null}
            {apiError ? (
              <div className="mt-3">
                <ErrorInline
                  info={{ status: 0, kind: "http", message: apiError }}
                  onRetry={failedRetry ?? (() => void loadToday())}
                />
              </div>
            ) : null}
            {restoredNote ? (
              <div className="mt-3 flex items-center gap-3 rounded-xl border-2 border-[#8fd0a8] bg-[#f0fbf3] px-3.5 py-2.5">
                <p className="flex-1 text-[13px] font-semibold text-[#137547]">
                  Restored your unsaved validation answers from before sign-in.
                </p>
                <button
                  type="button"
                  onClick={() => setRestoredNote(false)}
                  className="min-h-[36px] shrink-0 rounded-lg border-2 border-[#8fd0a8] bg-white px-3 font-display text-[12.5px] font-extrabold text-[#137547]"
                >
                  OK
                </button>
              </div>
            ) : null}
          </section>
          </div>

          {/* Commitments */}
          <section className="mt-8">
            <h2 className="font-display text-[19px] font-extrabold leading-[1.25] tracking-[-0.01em] text-[#0b1b3a]">Daily commitments</h2>
            <div className="mt-4 space-y-4">
              {commitments.map((c) => {
                const done = Boolean(validated[c.id]);
                const failed = Boolean(failedIds[c.id]) && !done;
                const focusMins =
                  c.focusStartedAt && nowTick
                    ? Math.floor((c.focusAccumulatedSeconds ?? 0) / 60000) +
                      (c.focusPausedAt
                        ? 0
                        : Math.max(0, Math.floor((nowTick.getTime() - Date.parse(c.focusStartedAt)) / 60000)))
                    : null;
                const isDsa = isDsaCommitment(c);
                const lowerTitle = c.title.toLowerCase();
                const taskTheme = isDsa
                  ? {
                      ring: "bg-gradient-to-r from-rose-400 via-rose-300 to-orange-300 shadow-[0_8px_24px_rgba(244,63,94,0.18)]",
                      duration: "bg-rose-50 text-rose-700 border-rose-200/80",
                    }
                  : c.id === "ai" || lowerTitle.includes("ai engineering")
                    ? {
                        ring: "bg-gradient-to-r from-violet-400 via-purple-300 to-fuchsia-300 shadow-[0_8px_22px_rgba(139,92,246,0.14)]",
                        duration: "bg-violet-50 text-violet-700 border-violet-200/80",
                      }
                    : c.id === "projects" || lowerTitle.includes("herorag") || lowerTitle.includes("project")
                      ? {
                          ring: "bg-gradient-to-r from-indigo-400 via-blue-300 to-sky-300 shadow-[0_8px_22px_rgba(99,102,241,0.14)]",
                          duration: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
                        }
                      : c.id === "communication" || lowerTitle.includes("communication")
                        ? {
                            ring: "bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 shadow-[0_8px_22px_rgba(16,185,129,0.14)]",
                            duration: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
                          }
                        : c.id === "core_cs" || lowerTitle.includes("aptitude") || lowerTitle.includes("core cs")
                          ? {
                              ring: "bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-300 shadow-[0_8px_22px_rgba(245,158,11,0.15)]",
                              duration: "bg-amber-50 text-amber-800 border-amber-200/80",
                            }
                          : c.id === "foundation" || lowerTitle.includes("foundation")
                            ? {
                                ring: "bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-300 shadow-[0_8px_22px_rgba(59,130,246,0.14)]",
                                duration: "bg-blue-50 text-blue-700 border-blue-200/80",
                              }
                            : c.id === "software" || lowerTitle.includes("amazon")
                              ? {
                                  ring: "bg-gradient-to-r from-purple-400 via-indigo-300 to-violet-300 shadow-[0_8px_22px_rgba(168,85,247,0.14)]",
                                  duration: "bg-purple-50 text-purple-700 border-purple-200/80",
                                }
                              : c.id === "aws" || lowerTitle.includes("aws") || lowerTitle.includes("cloud")
                                ? {
                                    ring: "bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 shadow-[0_8px_22px_rgba(14,165,233,0.14)]",
                                    duration: "bg-sky-50 text-sky-700 border-sky-200/80",
                                  }
                                : c.id === "ai_assisted" || lowerTitle.includes("ai-assisted")
                                  ? {
                                      ring: "bg-gradient-to-r from-fuchsia-400 via-pink-300 to-rose-300 shadow-[0_8px_22px_rgba(217,70,239,0.14)]",
                                      duration: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200/80",
                                    }
                                  : c.id === "career-ship" || lowerTitle.includes("career")
                                    ? {
                                        ring: "bg-gradient-to-r from-lime-400 via-emerald-300 to-teal-300 shadow-[0_8px_22px_rgba(132,204,22,0.14)]",
                                        duration: "bg-lime-50 text-lime-800 border-lime-200/80",
                                      }
                                    : {
                                        ring: "bg-gradient-to-r from-yellow-400 via-amber-300 to-orange-200 shadow-[0_8px_22px_rgba(234,179,8,0.14)]",
                                        duration: "bg-yellow-50 text-yellow-800 border-yellow-200/80",
                                      };
                const dsaTaskInfo =
                  isDsa && c.id !== "recovery" ? DSA_TASKS[dsaTaskNum] : undefined;
                const commSession = c.id === "comm" ? commSessionOfDay(nowTick ?? new Date()) : null;
                const displaySubtitle = commSession
                  ? `${commSession.title} · ${commSession.dayLabel}`
                  : dsaTaskInfo
                    ? `${dsaTaskInfo.title} · ${dsaTaskInfo.source}`
                    : c.subtitle;
                const underEffort =
                  done &&
                  c.effortMinutes != null &&
                  c.plannedMinutes != null &&
                  c.effortMinutes < c.plannedMinutes;
                return (
                  <div
                    key={c.id}
                    className={`rounded-[22px] p-[1.5px] transition-all ${taskTheme.ring}`}
                  >
                    <article className="flex items-center gap-4 rounded-[20.5px] bg-white px-5 py-5">
                    <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-[14px] ring-1 ring-slate-900/5 ${c.tint} ${c.iconColor}`}>
                      {(ICONS[c.id] ?? ICONS.dsa)()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3
                        style={{
                          fontFamily: isDsa
                            ? "var(--font-space-task), sans-serif"
                            : c.id === "communication" || lowerTitle.includes("communication")
                              ? "var(--font-serif-task), Georgia, serif"
                              : c.id === "core_cs" || lowerTitle.includes("aptitude") || lowerTitle.includes("core cs")
                                ? "var(--font-outfit-task), sans-serif"
                                : "var(--font-space-task), sans-serif",
                        }}
                        className="text-[16px] font-bold leading-[1.2] tracking-[-0.01em] text-[#0f172a]"
                      >
                        {c.title}
                      </h3>
                      {displaySubtitle ? (
                        <p className="mt-0.5 text-[12px] font-medium leading-snug text-slate-500">{displaySubtitle}</p>
                      ) : null}
                      {c.compulsory ? (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span className="inline-block rounded-md border border-[#9adbb5] bg-[#dcf5e3] px-2.5 py-[3px] text-[12px] font-bold text-[#12805c]">
                            Compulsory
                          </span>
                        </div>
                      ) : null}
                      {isDsa && !done ? (
                        <span
                          className={`mt-1.5 inline-block whitespace-nowrap rounded-md border px-2 py-[3px] text-[11px] font-extrabold leading-none ${
                            focusMins != null && focusMins >= 25
                              ? "border-[#9adbb5] bg-[#dcf5e3] text-[#12805c]"
                              : "border-[#c7dbfc] bg-[#e8f0fe] text-[#2456e6]"
                          }`}
                        >
                          {focusMins != null && focusMins >= 25
                            ? "✓ 25m sprint done. Keep going"
                            : "🎯 First: 25m sprint"}
                        </span>
                      ) : null}
                      {failed ? (
                        <p className="mt-1 text-[12px] font-medium text-amber-600">
                          Not validated · tap to retry
                        </p>
                      ) : null}
                      {isDsa && c.id !== "recovery" && !done ? (
                        <p className="mt-1 text-[11.5px] font-medium leading-snug text-slate-500">
                          💡 {dsaHint(dsaTaskNum)}
                        </p>
                      ) : null}
                      {commSession && !done ? (
                        <p className="mt-1 text-[11.5px] font-medium leading-snug text-slate-500">
                          🎯 {commSession.drill}
                          {commSession.revision ? <span className="block text-slate-400">↺ {commSession.revision}</span> : null}
                          <span className="block text-slate-400">{COMM_STRUCTURE}</span>
                        </p>
                      ) : null}
                      {c.id === "ai" ? (
                        aiTopic ? (
                          <div className="mt-1.5">
                            <p className="text-[11.5px] font-bold leading-snug text-[#5b21b6]">
                              {aiTopic.level} · {aiTopic.key}: {aiTopic.title}
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {checksFor(aiTopic.type).map((label) => {
                                const doneKey = checkDoneKey(aiTopic.key, label);
                                const isDone = aiDone.has(doneKey);
                                return (
                                  <button
                                    key={label}
                                    type="button"
                                    aria-pressed={isDone}
                                    disabled={aiBusyKey === doneKey}
                                    onClick={() => void toggleAiCheck(aiTopic.key, label)}
                                    className={`inline-flex min-h-[32px] items-center gap-1 rounded-full border px-2.5 text-[11.5px] font-extrabold transition active:scale-95 disabled:opacity-50 ${
                                      isDone
                                        ? "border-[#9adbb5] bg-[#dcf5e3] text-[#12805c]"
                                        : "border-[#c7dbfc] bg-white text-[#2456e6]"
                                    }`}
                                  >
                                    {isDone ? "✓ " : ""}{label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <p className="mt-1 text-[11.5px] font-bold text-[#5b21b6]">All AI topics done 🎉</p>
                        )
                      ) : null}
                      {c.id === "project" ? (
                        heroTask ? (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="text-[11.5px] font-bold leading-snug text-[#9a3412]">
                              {heroTask.key}: {heroTask.title}
                            </span>
                            <button
                              type="button"
                              aria-pressed={aiDone.has(`${heroTask.key}:done`)}
                              disabled={aiBusyKey === `${heroTask.key}:done`}
                              onClick={() => void toggleAiCheck(heroTask.key, "Done")}
                              className={`inline-flex min-h-[32px] items-center rounded-full border px-2.5 text-[11.5px] font-extrabold transition active:scale-95 disabled:opacity-50 ${
                                aiDone.has(`${heroTask.key}:done`)
                                  ? "border-[#9adbb5] bg-[#dcf5e3] text-[#12805c]"
                                  : "border-orange-300 bg-white text-[#c2410c]"
                              }`}
                            >
                              {aiDone.has(`${heroTask.key}:done`) ? "✓ Done" : "Mark done"}
                            </button>
                          </div>
                        ) : (
                          <p className="mt-1 text-[11.5px] font-bold text-[#9a3412]">All HeroRAG queue tasks done 🎉</p>
                        )
                      ) : null}
                      {startedAt && !isFinished && !done ? (
                        c.focusStartedAt ? (
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <p className="text-[12px] font-bold text-[#2456e6]">
                              {c.focusPausedAt
                                ? `Paused · ${formatElapsed(focusMins ?? 0)}`
                                : `Focus ${focusMins != null ? formatElapsed(focusMins) : "0m"} · tap ✓ when done`}
                            </p>
                            <button
                              type="button"
                              disabled={busyAction !== null}
                              onClick={() => void toggleFocusPause(c)}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#c7dbfc] bg-[#e8f0fe] px-3 font-display text-[11.5px] font-extrabold text-[#2456e6] transition active:scale-95 disabled:opacity-50"
                            >
                              {c.focusPausedAt ? "▶ Resume" : "⏸ Pause"}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={busyAction !== null}
                            onClick={() => void beginFocus(c)}
                            className="mt-1.5 inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#c7dbfc] bg-[#e8f0fe] px-3 font-display text-[11.5px] font-extrabold text-[#2456e6] transition active:scale-95 disabled:opacity-50"
                          >
                            ▶ Start focus
                          </button>
                        )
                      ) : null}
                      {done && c.effortMinutes != null ? (
                        <p className={`mt-1 text-[11.5px] font-bold leading-snug ${underEffort ? "text-rose-600" : "text-slate-500"}`}>
                          Effort {formatElapsed(c.effortMinutes)} of {c.durationLabel} planned
                          {underEffort && c.plannedMinutes != null
                            ? ` · under by ${formatElapsed(c.plannedMinutes - c.effortMinutes)}`
                            : ""}
                        </p>
                      ) : null}
                    </div>
                    <span
                      style={{ fontFamily: "var(--font-mono-task), monospace" }}
                      className={`mr-1 shrink-0 rounded-lg border px-2.5 py-1 text-[12.5px] font-bold tabular-nums leading-[1.2] ${taskTheme.duration}`}
                    >
                      {c.durationLabel}
                    </span>
                    {startedAt ? (
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={done}
                        aria-label={done ? `${c.title} validated` : `Validate ${c.title}`}
                        disabled={isFinished || done}
                        onClick={() => openValidation(c.id)}
                        className={
                          done
                            ? "grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#22a06b] text-white shadow-[0_2px_8px_rgba(34,160,107,0.45)]"
                            : "h-7 w-7 shrink-0 rounded-lg border-[2.5px] border-slate-300 bg-white " +
                              (!isFinished ? "cursor-pointer border-slate-400 active:border-[#2456e6]" : "cursor-not-allowed opacity-70")
                        }
                      >
                        {done ? <CheckIcon className="h-4 w-4" /> : null}
                      </button>
                    ) : null}
                    {done && startedAt && !isFinished ? (
                      <button
                        type="button"
                        onClick={() => openAmendment(c.id)}
                        className="shrink-0 font-display text-[12px] font-extrabold text-[#2456e6] underline underline-offset-2"
                      >
                        Amend
                      </button>
                    ) : null}
                  </article>
                  </div>
                );
              })}
            </div>

            {sideLoadError ? (
              <div className="mt-5">
                <ErrorStateSection
                  info={{ status: 0, kind: "http", message: sideLoadError }}
                  title="Some panels couldn’t load"
                  body="Reconciliation and backlog couldn’t be loaded. Your mission above is unaffected. Retry to load them."
                  onRetry={() => void loadSideData()}
                />
              </div>
            ) : null}

            {pendingRecon.length > 0 ? (
              <section aria-label="Reconciliation needed" className="mt-5 rounded-[20px] border-2 border-[#f2c879] bg-[#fff9ec] p-4 shadow-sm">
                <h3 className="font-display text-[16px] font-extrabold text-amber-900">
                  Yesterday wasn’t finished. What happened?
                </h3>
                <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-amber-800">
                  A past day is still open, so Start stays blocked until you say what
                  actually happened for each task below. Nothing is invented for you.
                </p>
                {pendingRecon.map((m) => (
                  <div key={m.mission_id} className="mt-3 rounded-[14px] border border-amber-200 bg-white px-3.5 py-3">
                    <p className="font-display text-[13px] font-extrabold text-[#102243]">{m.operational_date}</p>
                    {m.assignments.filter((a) => a.status !== "validated").map((a) => (
                      <label key={a.id} className="mt-2 flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate text-[13px] font-semibold text-slate-600">{a.campaign_title}</span>
                        <select
                          value={reconChoices[a.id] ?? "missed"}
                          onChange={(e) => setReconChoices((prev) => ({ ...prev, [a.id]: e.target.value }))}
                          className="h-[40px] shrink-0 rounded-[10px] border-2 border-slate-300 bg-white px-2 text-[12.5px] font-bold text-[#102243]"
                          aria-label={`What happened for ${a.campaign_title}`}
                        >
                          <option value="missed">I skipped it</option>
                          <option value="unrecorded">I did it, didn’t log it</option>
                          <option value="excused">Life / emergency</option>
                        </select>
                      </label>
                    ))}
                    <button
                      type="button"
                      disabled={busyAction === "reconcile"}
                      onClick={() => void reconcileOne(m)}
                      className="mt-3 min-h-[44px] w-full rounded-[12px] bg-amber-500 font-display text-[13.5px] font-extrabold text-white active:scale-[0.99] disabled:opacity-60"
                    >
                      {busyAction === "reconcile" ? "Reconciling…" : "Confirm & unblock Start"}
                    </button>
                  </div>
                ))}
              </section>
            ) : null}

            {!startedAt && !isFinished && backlogItems[0] && !backlogItems[0].deferrals.some((d) => d.date === todayDate) ? (
              <section aria-label="Recovery deferral" className="mt-5 rounded-[18px] border-2 border-[#d7c6ff] bg-[#f5f0ff] px-4 py-3.5">
                <p className="text-[13px] font-semibold leading-relaxed text-slate-600">
                  <span className="font-display font-extrabold text-[#102243]">Recovery pending:</span> {backlogItems[0].campaign_title}
                  {" "}attaches to today’s mission at Start. Only the oldest attaches each day.{" "}
                  {backlogItems.length > 1 ? (
                    <>
                      {backlogItems.length} in queue · next:{" "}
                      {backlogItems.slice(1, 3).map((b) => b.campaign_title).join(", ")}
                      {backlogItems.length > 3 ? "…" : ""}
                    </>
                  ) : (
                    "1 in queue."
                  )}
                </p>
                {showDefer ? (
                  <div className="mt-2.5 flex gap-2">
                    <input
                      className="h-[46px] min-w-0 flex-1 rounded-[12px] border-2 border-slate-300 bg-white px-3 text-[13.5px] font-semibold text-[#102243] outline-none focus:border-[#2456e6]"
                      value={deferReason}
                      onChange={(e) => setDeferReason(e.target.value)}
                      placeholder="Reason for deferring (required)"
                      aria-label="Deferral reason"
                    />
                    <button type="button" disabled={busyAction === "defer"} onClick={() => void saveDeferral()} className="min-h-[46px] shrink-0 rounded-[12px] bg-[#6d3df5] px-4 font-display text-[13px] font-extrabold text-white disabled:opacity-60">
                      {busyAction === "defer" ? "Deferring…" : "Defer"}
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setShowDefer(true)} className="mt-2 font-display text-[13px] font-extrabold text-[#6d3df5] underline underline-offset-2">
                    Defer recovery to tomorrow
                  </button>
                )}
              </section>
            ) : null}

            {/* Action slot */}
            {protectedToday && !startedAt && !isFinished ? null : !startedAt && !isFinished ? (
              <>
                <p className="mt-5 text-center text-[13.5px] font-medium text-slate-500">
                  Start your mission to validate commitments.
                </p>
                <button
                  type="button"
                  disabled={busyAction === "start"}
                  onClick={startMission}
                  className="mt-3.5 flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#2f6fed] via-[#2456e6] to-[#1d4ed8] font-display text-[17px] font-extrabold tracking-[-0.01em] text-white shadow-[0_12px_28px_rgba(36,86,230,0.34)] ring-1 ring-inset ring-white/25 transition-all hover:brightness-105 active:scale-[0.985] disabled:opacity-60"
                >
                  <PlayIcon />
                  {busyAction === "start" ? "Starting…" : "Start mission"}
                </button>
              </>
            ) : isFinished ? (
              <>
                <button
                  type="button"
                  onClick={openReport}
                  className="mt-6 flex h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#2f6fed] via-[#2456e6] to-[#1d4ed8] font-display text-[17px] font-extrabold tracking-[-0.01em] text-white shadow-[0_12px_28px_rgba(36,86,230,0.34)] ring-1 ring-inset ring-white/25 transition-all hover:brightness-105 active:scale-[0.985]"
                >
                  View Report
                </button>
                {confirmCompleteSeason ? (
                  <div className="mt-3 flex gap-2">
                    <button type="button" disabled={busyAction === "complete-season"} onClick={() => void completeSeasonNow()} className="min-h-[48px] flex-1 rounded-[13px] bg-amber-500 font-display text-[14px] font-extrabold text-white disabled:opacity-60">
                      {busyAction === "complete-season" ? "Completing…" : "Yes, complete season now"}
                    </button>
                    <button type="button" onClick={() => setConfirmCompleteSeason(false)} className="min-h-[48px] rounded-[13px] border-2 border-slate-300 bg-white px-4 font-display text-[14px] font-extrabold text-slate-600">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmCompleteSeason(true)} className="mt-3 min-h-[44px] w-full font-display text-[13px] font-extrabold text-slate-400 underline underline-offset-2">
                    Complete season now
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="mt-6 rounded-2xl border-2 border-[#f5d78f] bg-[#fff8ea] px-4 py-4 text-center shadow-[0_4px_14px_rgba(217,164,65,0.18)]">
                  <p className="text-[16px] font-extrabold text-[#0b1b3a]">🔥 Keep going, hero!</p>
                  <p className="mt-1 text-[13px] text-slate-500">
                    Started {startedAt ? istTimeLabel(new Date(startedAt)) : "not started"} · Elapsed <ElapsedLabel startedAt={startedAt} finishedAt={finishedAt} />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openFinish}
                  className={
                    allValidated
                      ? "mt-3.5 flex h-14 w-full items-center justify-center rounded-2xl bg-[#2456e6] font-display text-[17px] font-extrabold text-white shadow-[0_12px_26px_rgba(36,86,230,0.38)] active:bg-[#1e47c4]"
                      : "mt-3.5 flex h-14 w-full items-center justify-center rounded-2xl border-[2.5px] border-[#2456e6] bg-white font-display text-[17px] font-extrabold text-[#2456e6] active:bg-[#eef3ff]"
                  }
                >
                  Finish mission
                </button>
              </>
            )}
          </section>
        </main>

        <BottomNav active="Today" />

        {/* Validation modal */}
        {active ? (
          <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#0b1b3a]/45 p-4" role="dialog" aria-modal="true" aria-label={`Validate ${active.title}`}>
            <div className="modal-pop w-full max-w-[400px] rounded-[24px] border-2 border-slate-200 bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold uppercase leading-[1.3] tracking-[0.09em] text-[#2456e6]">
                    Validate commitment
                  </p>
                  <h3 className="mt-0.5 truncate font-display text-[19px] font-extrabold leading-[1.25] text-[#0b1b3a]">
                    {active.title}
                  </h3>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {!result ? (
                    <span className="whitespace-nowrap rounded-full border-2 border-slate-200 bg-[#eef2f7] px-3 py-1 font-display text-[12px] font-extrabold tabular-nums text-slate-600">
                      {step + 1} / 3
                    </span>
                  ) : null}
                  <button type="button" aria-label="Close validation" onClick={closeValidation} className="grid h-9 w-9 place-items-center rounded-full text-slate-600 active:bg-slate-100">
                    <XIcon />
                  </button>
                </div>
              </div>

              {amendMode && !result ? (
                <label className="mt-4 block">
                  <span className="block font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400">
                    Amendment reason (required, saved with the correction)
                  </span>
                  <input
                    className="mt-2 h-[48px] w-full rounded-[12px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 text-[14px] font-semibold text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white"
                    value={amendReason}
                    onChange={(e) => setAmendReason(e.target.value)}
                    placeholder="e.g. marked Yes in error"
                  />
                </label>
              ) : null}

              {!amendMode && !result ? (
                <label className="mt-4 block">
                  <span className="block font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400">
                    Actual study time (optional)
                  </span>
                  <input
                    className="mt-2 h-[48px] w-full rounded-[12px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 text-[14px] font-semibold text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white"
                    value={effortOverride}
                    onChange={(e) => setEffortOverride(e.target.value)}
                    inputMode="numeric"
                    placeholder="Minutes. Leave blank to use the timer"
                  />
                  <span className="mt-1 block text-[11.5px] font-medium leading-relaxed text-slate-500">
                    Took a break without pausing? Enter the minutes you really studied.
                  </span>
                </label>
              ) : null}

              {!result ? (
                <>
                  <div className="mt-5 rounded-2xl border-2 border-[#c7dbff] bg-[#eef3ff] px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
                    <p className="font-display text-[18px] font-bold leading-[1.4] text-[#12275a]">
                      {active.questions[step]}
                    </p>
                    <div className="mt-3.5 flex gap-1.5" aria-hidden>
                      {[0, 1, 2].map((i) => (
                        <span key={i} className={`h-2.5 rounded-full transition-all duration-300 ${i <= step ? "w-7 bg-[#2456e6]" : "w-2.5 bg-[#c7dbff]"}`} />
                      ))}
                    </div>
                  </div>
                  {modalError ? (
                    <div className="mt-4">
                      <ErrorInline
                        info={modalError}
                        onRetry={() => {
                          const pending = pendingSubmitRef.current;
                          if (pending) void submitAnswers(pending);
                        }}
                      />
                    </div>
                  ) : null}
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <button type="button" disabled={submittingValidation} onClick={() => answer(false)} className="h-[52px] rounded-xl border-[2.5px] border-slate-300 bg-white font-display text-[16px] font-extrabold text-[#102243] active:border-slate-400 active:bg-slate-50 disabled:opacity-60">
                      No
                    </button>
                    <button type="button" disabled={submittingValidation} onClick={() => answer(true)} className="h-[52px] rounded-xl bg-gradient-to-r from-[#2456e6] to-[#4f7cff] font-display text-[16px] font-extrabold text-white shadow-[0_8px_20px_rgba(36,86,230,0.35)] active:bg-[#1e47c4] disabled:opacity-60">
                      {submittingValidation ? "Saving…" : "Yes"}
                    </button>
                  </div>
                </>
              ) : result.pass ? (
                <>
                  <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#e8f7ee] p-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#22a06b] text-white"><CheckIcon /></span>
                    <div>
                      <p className="font-extrabold text-[#137547]">Validated</p>
                      <p className="mt-0.5 text-[13px] text-slate-600">
                        {result.yesCount} out of 3 Yes. Commitment complete.
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={closeValidation} className="mt-5 h-12 w-full rounded-[10px] bg-[#2456e6] font-bold text-white active:bg-[#1e47c4]">
                    Done
                  </button>
                </>
              ) : (
                <>
                  <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#fdecec] p-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e5484d] text-white"><XIcon /></span>
                    <div>
                      <p className="font-extrabold text-[#b42318]">Not validated</p>
                      <p className="mt-0.5 text-[13px] text-slate-600">
                        Fewer than 2 Yes. You can retry this commitment.
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={() => { setResult(null); setStep(0); setAnswers([]); }} className="mt-5 h-12 w-full rounded-[10px] bg-[#2456e6] font-bold text-white active:bg-[#1e47c4]">
                    Try again
                  </button>
                </>
              )}
            </div>
          </div>
        ) : null}

        {/* Finish review modal */}
        {showFinish ? (
          <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#0b1b3a]/45 p-3" role="dialog" aria-modal="true" aria-label="Finish mission review">
            <div className="modal-pop w-full max-w-[360px] rounded-[20px] border-2 border-slate-200 bg-white p-4 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-extrabold uppercase leading-[1.3] tracking-[0.09em] text-[#2456e6]">
                    Mission closure
                  </p>
                  <h3 className="mt-0.5 truncate font-display text-[17px] font-extrabold leading-[1.2] text-[#0b1b3a]">
                    Finish mission
                  </h3>
                </div>
                <button type="button" aria-label="Cancel finish" onClick={requestCloseTop} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-600 active:bg-slate-100">
                  <XIcon />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-3 rounded-xl border-2 border-[#c7dbff] bg-[#eef3ff] px-3.5 py-3">
                <span className="font-display text-[22px] font-extrabold tabular-nums leading-[1.1] text-[#12275a]">
                  {validatedCount}/{assigned}
                </span>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-extrabold leading-[1.3] text-[#12275a]">commitments validated</p>
                  <p className="mt-0.5 text-[11.5px] font-medium leading-[1.35] text-slate-500">
                    Review and confirm to finish today’s mission.
                  </p>
                </div>
              </div>

              <ul className="mt-3 space-y-2">
                {commitments.map((c) => {
                  const v = validated[c.id];
                  return (
                    <li
                      key={c.id}
                      className={`flex items-center gap-2.5 rounded-lg border-2 px-2.5 py-2 ${v ? "border-[#8fd0a8] bg-[#f0fbf3]" : "border-[#f2c879] bg-[#fff9ec]"}`}
                    >
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-white shadow-sm ring-1 ring-slate-900/10 ${c.tint} ${c.iconColor}`}>
                        {(ICONS[c.id] ?? ICONS.dsa)()}
                      </span>
                      <span className="min-w-0 flex-1 truncate whitespace-nowrap font-display text-[13.5px] font-extrabold leading-[1.25] text-[#102243]">
                        {c.title}
                      </span>
                      <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 px-2 py-[3px] text-[11px] font-extrabold leading-[1.2] ${v ? "border-[#9adbb5] bg-[#dcf5e3] text-[#12805c]" : "border-amber-300 bg-amber-50 text-amber-700"}`}>
                        {v ? <CheckIcon className="h-3 w-3" /> : null}
                        {v ? `${v.yesCount}/3 Yes` : "Incomplete"}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {!allValidated ? (
                <div className="mt-3 flex items-start gap-2 rounded-lg border-2 border-[#f2c879] bg-[#fff6e8] px-3 py-2.5">
                  <span className="mt-0.5 shrink-0 text-[13px] font-extrabold leading-[1.3] text-amber-600" aria-hidden>⚠</span>
                  <p className="text-[12px] font-semibold leading-[1.4] text-amber-800">
                    {incompleteText} Finish anyway?
                  </p>
                </div>
              ) : null}

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border-2 border-slate-200 bg-slate-50/70 px-2 py-2.5 text-center">
                  <p className="font-display text-[15px] font-extrabold tabular-nums leading-[1.2] text-[#102243]">{formatElapsed(plannedTotalMinutes)}</p>
                  <p className="mt-0.5 text-[9.5px] font-bold uppercase leading-[1.25] tracking-[0.07em] text-slate-400">Planned effort</p>
                </div>
                <div className="rounded-lg border-2 border-slate-200 bg-slate-50/70 px-2 py-2.5 text-center">
                  <p className="font-display text-[15px] font-extrabold tabular-nums leading-[1.2] text-[#102243]"><ElapsedLabel startedAt={startedAt} finishedAt={finishedAt} /></p>
                  <p className="mt-0.5 text-[9.5px] font-bold uppercase leading-[1.25] tracking-[0.07em] text-slate-400">Time taken</p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[12px] font-bold leading-[1.3] text-slate-600">
                  Extra work <span className="font-semibold text-slate-400">(optional)</span>
                </p>
                <div className="mt-1.5 flex gap-1 rounded-xl border-2 border-slate-200 bg-slate-50 p-1" role="radiogroup" aria-label="Extra work">
                  {(["not-indicated", "yes", "no"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={finishExtraWork === v}
                      onClick={() => setFinishExtraWork(v)}
                      className={
                        finishExtraWork === v
                          ? "flex-1 whitespace-nowrap rounded-lg bg-[#2456e6] px-1 py-2 font-display text-[12px] font-extrabold text-white shadow-[0_4px_12px_rgba(36,86,230,0.35)]"
                          : "flex-1 whitespace-nowrap rounded-lg px-1 py-2 font-display text-[12px] font-extrabold text-slate-500 active:bg-white"
                      }
                    >
                      {v === "not-indicated" ? "Not indicated" : v === "yes" ? "Yes" : "No"}
                    </button>
                  ))}
                </div>
              </div>

              {modalError ? (
                <div className="mt-4">
                  <ErrorInline info={modalError} onRetry={() => void confirmFinish()} />
                </div>
              ) : null}
              <button type="button" disabled={busyAction === "finish"} onClick={confirmFinish} className="mt-4 h-11 w-full rounded-xl bg-gradient-to-r from-[#2456e6] to-[#4f7cff] font-display text-[15px] font-extrabold text-white shadow-[0_8px_20px_rgba(36,86,230,0.35)] active:bg-[#1e47c4] disabled:opacity-60">
                {busyAction === "finish" ? "Finishing…" : "Confirm & finish"}
              </button>
              <button type="button" onClick={requestCloseTop} className="mt-2 h-[42px] w-full rounded-xl border-2 border-slate-200 bg-white font-display text-[14px] font-extrabold text-[#2456e6] active:bg-slate-50">
                Continue mission
              </button>
            </div>
          </div>
        ) : null}

        {/* Report modal (local stand-in until backend reporting slice) */}
        {showReport && isFinished ? (
          <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#0b1b3a]/45 p-3" role="dialog" aria-modal="true" aria-label="Daily report">
            <div className="modal-pop max-h-[92dvh] w-full max-w-[360px] overflow-y-auto rounded-[20px] border-2 border-slate-200 bg-white p-3.5 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-extrabold uppercase leading-[1.3] tracking-[0.09em] text-[#2456e6]">
                    Today’s result
                  </p>
                  <h3 className="mt-0.5 truncate font-display text-[16px] font-extrabold leading-[1.2] text-[#0b1b3a]">
                    Daily report
                  </h3>
                </div>
                <button type="button" aria-label="Close report" onClick={requestCloseTop} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-600 active:bg-slate-100">
                  <XIcon />
                </button>
              </div>

              <div className={`mt-2 flex items-center justify-between gap-3 rounded-xl border-2 px-3 py-2 ${outcome === "Fully fulfilled" ? "border-[#8fd0a8] bg-[#eefaf1]" : outcome === "Zero validated" ? "border-[#f3b8b8] bg-[#fdecec]" : "border-[#f2c879] bg-[#fff6e8]"}`}>
                <div className="min-w-0">
                  <p className={`font-display text-[15px] font-extrabold leading-[1.2] ${outcome === "Fully fulfilled" ? "text-[#12805c]" : outcome === "Zero validated" ? "text-[#b42318]" : "text-amber-800"}`}>{outcome}</p>
                  <p className="text-[11.5px] font-semibold tabular-nums text-slate-500">{validatedCount}/{assigned} commitments</p>
                </div>
                <span className={`shrink-0 rounded-full border-2 px-2.5 py-0.5 font-display text-[14px] font-extrabold tabular-nums ${outcome === "Fully fulfilled" ? "border-[#9adbb5] bg-white text-[#12805c]" : outcome === "Zero validated" ? "border-[#f3b8b8] bg-white text-[#b42318]" : "border-[#f2c879] bg-white text-amber-700"}`}>{percent}</span>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="rounded-lg border-2 border-slate-200 bg-slate-50/70 px-2 py-1.5 text-center">
                  <p className="font-display text-[14px] font-extrabold tabular-nums leading-[1.2] text-[#102243]">{formatElapsed(plannedTotalMinutes)}</p>
                  <p className="text-[9px] font-bold uppercase leading-[1.2] tracking-[0.07em] text-slate-400">Planned effort</p>
                </div>
                <div className="rounded-lg border-2 border-slate-200 bg-[#eef3ff] px-2 py-1.5 text-center">
                  <p className="font-display text-[14px] font-extrabold tabular-nums leading-[1.2] text-[#102243]"><ElapsedLabel startedAt={startedAt} finishedAt={finishedAt} /></p>
                  <p className="text-[9px] font-bold uppercase leading-[1.2] tracking-[0.07em] text-slate-400">Time taken</p>
                </div>
              </div>

              {finishSavedOffline ? (
                <p className="mt-3 rounded-lg border-2 border-[#f2c879] bg-[#fff9ec] px-3 py-2.5 text-[12px] font-semibold leading-[1.45] text-amber-800">
                  Mission saved and finished on the server. This report is shown from
                  this device because the page couldn’t reload. Everything will match
                  exactly after a refresh.
                </p>
              ) : null}
              <dl className="mt-2.5 space-y-1 text-[12.5px] text-slate-500">
                <div className="flex justify-between"><dt>Started</dt><dd className="font-bold tabular-nums text-[#102243]">{startedAt ? istTimeLabel(new Date(startedAt)) : "Not started"}</dd></div>
                <div className="flex justify-between"><dt>Finished</dt><dd className="font-bold tabular-nums text-[#102243]">{istTimeLabel(new Date(finishedAt))}</dd></div>
                <div className="flex justify-between"><dt>Extra work</dt><dd className="font-bold text-[#102243]">{extraWork === "not-indicated" ? "Not indicated" : extraWork === "yes" ? "Yes" : "No"}</dd></div>
              </dl>

              <ul className="mt-2.5 space-y-1.5 border-t-2 border-slate-100 pt-2.5">
                {commitments.map((c) => {
                  const v = validated[c.id];
                  return (
                    <li key={c.id} className={`flex items-center gap-2 rounded-lg border-2 px-2 py-1.5 ${v ? "border-[#8fd0a8] bg-[#f0fbf3]" : "border-[#f2c879] bg-[#fff9ec]"}`}>
                      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-white shadow-sm ring-1 ring-slate-900/10 ${c.tint} ${c.iconColor}`}>
                        {(ICONS[c.id] ?? ICONS.dsa)()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate whitespace-nowrap font-display text-[12.5px] font-extrabold leading-[1.2] text-[#102243]">{c.title}</span>
                        {v && c.effortMinutes != null ? (
                          <span className={`block truncate text-[10.5px] font-bold leading-[1.2] ${c.plannedMinutes != null && c.effortMinutes < c.plannedMinutes ? "text-rose-600" : "text-slate-400"}`}>
                            {formatElapsed(c.effortMinutes)} / {c.durationLabel}
                            {c.plannedMinutes != null && c.effortMinutes < c.plannedMinutes
                              ? ` · under ${formatElapsed(c.plannedMinutes - c.effortMinutes)}`
                              : ""}
                          </span>
                        ) : null}
                      </span>
                      <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 px-1.5 py-[2px] text-[10.5px] font-extrabold leading-[1.2] ${v ? "border-[#9adbb5] bg-[#dcf5e3] text-[#12805c]" : "border-amber-300 bg-amber-50 text-amber-700"}`}>
                        {v ? <CheckIcon className="h-3 w-3" /> : null}
                        {v ? `${v.yesCount}/3 Yes` : "Incomplete"}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-2.5 rounded-lg bg-[#eef2f7] px-2.5 py-2 text-[11px] leading-[1.4] text-slate-600">
                <span className="font-bold text-[#102243]">Time taken</span> is clock time, start to finish. It is not study time.
              </p>
              <button type="button" onClick={requestCloseTop} className="mt-2.5 h-10 w-full rounded-xl bg-gradient-to-r from-[#2456e6] to-[#4f7cff] font-display text-[14px] font-extrabold text-white shadow-[0_8px_20px_rgba(36,86,230,0.35)] active:bg-[#1e47c4]">
                Done
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
