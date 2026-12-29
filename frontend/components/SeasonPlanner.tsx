"use client";

/* Future-seasons planner: Seasons 02-07 prefilled recommendations, fully
 * editable before their time. One season card at a time (pager: prev/next,
 * swipe, progress bar) so there is no six-card scroll. All edits stay in
 * local state until the single atomic Save (PUT /onboarding/plan);
 * validation failures jump the pager to the offending card. Dates are
 * optional (a planned season with no start date activates right after the
 * previous one completes; a dated one activates on that date). Campaigns
 * may repeat across seasons by design: rows carry Follow-up / Returns / New
 * badges computed from the preceding seasons (Season 01 arrives as
 * carryover_from). */

import { useEffect, useRef, useState } from "react";
import {
  ErrorStateSection,
  errorInfo,
  type ErrorInfo,
} from "@/components/ErrorState";
import { slugForRoadmapId } from "@/lib/campaignSlugs";
import { InlineLoader } from "@/components/LoadingSkeleton";
import {
  getPlan,
  savePlan,
  type OnboardingSeason,
  type PlanSeasonInput,
} from "@/lib/api";
import { PROJECT_ASCEND_CAMPAIGNS } from "@/lib/roadmap";

const labelCls =
  "block font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400";
const inputCls =
  "mt-2 h-[50px] w-full rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 text-[15px] font-semibold text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white";
const MODES = ["primary", "continuous"] as const;

type Badge = "follow-up" | "returns" | "new";
const BADGE_STYLE: Record<Badge, { label: string; cls: string }> = {
  "follow-up": { label: "Follow-up", cls: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  returns: { label: "Returns", cls: "border-amber-200 bg-amber-50 text-amber-700" },
  new: { label: "New", cls: "border-blue-200 bg-blue-50 text-blue-700" },
};

function minutesLabel(minutes: number | null): string {
  if (minutes === null || typeof minutes !== "number" || Number.isNaN(minutes)) return "Not set";
  if (minutes % 60 === 0) return `${minutes / 60}h`;
  if (minutes >= 90) return `${Math.round((minutes / 60) * 10) / 10}h`;
  return `${minutes}m`;
}

function seasonNumber(name: string, fallback: number): number {
  const m = /^Season\s+(\d+)/.exec(name.trim());
  return m ? Number(m[1]) : fallback;
}

type Props = {
  onDone?: () => void;
  doneLabel?: string;
  /** Hide the built-in explanation (pages that already explain the step). */
  intro?: boolean;
};

export default function SeasonPlanner({ onDone, doneLabel = "Done", intro = true }: Props) {
  const [seasons, setSeasons] = useState<OnboardingSeason[]>([]);
  const [carryover, setCarryover] = useState<{ slug: string; title: string }[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ErrorInfo | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [datesOpen, setDatesOpen] = useState(false);
  const [removedBySeason, setRemovedBySeason] = useState<Record<string, string[]>>({});
  const savedSlugsRef = useRef<Record<string, Set<string>>>({});
  const cardRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const active = seasons[activeIndex] ?? null;

  async function load() {
    try {
      const data = await getPlan();
      const rows = Array.isArray(data.seasons) ? data.seasons : [];
      setSeasons(rows);
      setCarryover(Array.isArray(data.carryover_from) ? data.carryover_from : []);
      const saved: Record<string, Set<string>> = {};
      for (const s of rows) saved[s.id] = new Set(s.campaigns.map((c) => c.slug));
      savedSlugsRef.current = saved;
      setActiveIndex((i) => Math.min(i, Math.max(rows.length - 1, 0)));
      setError(null);
    } catch (err) {
      setError(errorInfo(err, "Future seasons couldn’t load."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    setShowAdd(false);
    setDatesOpen(Boolean(
      active?.original_start_date || active?.original_end_date || active?.planned_eligible_days
    ));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id]);

  function scrollCard() {
    requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function goTo(idx: number) {
    const next = Math.min(Math.max(idx, 0), seasons.length - 1);
    if (next === activeIndex) return;
    setActiveIndex(next);
    scrollCard();
  }

  function updateSeason(id: string, patch: Partial<OnboardingSeason>) {
    setSeasons((rows) => rows.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function updateCampaign(
    seasonId: string,
    slug: string,
    patch: Partial<OnboardingSeason["campaigns"][number]>
  ) {
    setSeasons((rows) =>
      rows.map((s) =>
        s.id !== seasonId
          ? s
          : { ...s, campaigns: s.campaigns.map((c) => (c.slug === slug ? { ...c, ...patch } : c)) }
      )
    );
  }

  function addCampaign(seasonId: string, roadmapId: string) {
    const campaign = PROJECT_ASCEND_CAMPAIGNS.find((c) => c.id === roadmapId);
    if (!campaign) return;
    const slug = slugForRoadmapId(roadmapId);
    setSeasons((rows) =>
      rows.map((s) =>
        s.id !== seasonId || s.campaigns.some((c) => c.slug === slug)
          ? s
          : {
              ...s,
              campaigns: [
                ...s.campaigns,
                { slug, title: campaign.title, mode: "continuous", planned_minutes: 30, is_compulsory: false, scheduled_days: 127 },
              ],
            }
      )
    );
    // Re-adding a previously removed saved campaign cancels its removal.
    setRemovedBySeason((prev) => {
      const list = (prev[seasonId] ?? []).filter((x) => x !== slug);
      return { ...prev, [seasonId]: list };
    });
  }

  function removeCampaign(seasonId: string, slug: string) {
    setSeasons((rows) =>
      rows.map((s) =>
        s.id !== seasonId ? s : { ...s, campaigns: s.campaigns.filter((c) => c.slug !== slug) }
      )
    );
    // Only server-saved rows need an explicit removal on save; rows added
    // this session simply vanish locally.
    if (savedSlugsRef.current[seasonId]?.has(slug)) {
      setRemovedBySeason((prev) => ({
        ...prev,
        [seasonId]: [...new Set([...(prev[seasonId] ?? []), slug])],
      }));
    }
  }

  function badgeFor(slug: string, seasonIdx: number): Badge {
    const prevSlugs = new Set(
      seasonIdx === 0
        ? carryover.map((c) => c.slug)
        : seasons[seasonIdx - 1].campaigns.map((c) => c.slug)
    );
    if (prevSlugs.has(slug)) return "follow-up";
    const seen = new Set<string>(carryover.map((c) => c.slug));
    for (let i = 0; i < seasonIdx; i += 1) {
      for (const c of seasons[i].campaigns) seen.add(c.slug);
    }
    return seen.has(slug) ? "returns" : "new";
  }

  async function save() {
    if (busy) return;
    for (let i = 0; i < seasons.length; i += 1) {
      const s = seasons[i];
      if (s.campaigns.length === 0) {
        setActiveIndex(i);
        scrollCard();
        setError({
          status: 0,
          kind: "validation",
          message: `${s.name}: a season needs at least one daily commitment.`,
        });
        return;
      }
      if (s.campaigns.filter((c) => c.mode === "primary").length > 2) {
        setActiveIndex(i);
        scrollCard();
        setError({
          status: 0,
          kind: "validation",
          message: `${s.name} has more than two primary campaigns. A season has at most two.`,
        });
        return;
      }
      if (s.original_start_date && s.original_end_date && s.original_end_date < s.original_start_date) {
        setActiveIndex(i);
        scrollCard();
        setError({
          status: 0,
          kind: "validation",
          message: `${s.name}: deadline cannot be before its start date.`,
        });
        return;
      }
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const payload: PlanSeasonInput[] = seasons.map((s) => {
        const removed = removedBySeason[s.id] ?? [];
        return {
          id: s.id,
          name: s.name,
          objectives: s.objectives,
          original_start_date: s.original_start_date,
          original_end_date: s.original_end_date,
          planned_eligible_days: s.planned_eligible_days,
          campaigns: s.campaigns.map((c) => ({
            slug: c.slug,
            mode: c.mode,
            planned_minutes: c.planned_minutes ?? undefined,
            is_compulsory: c.is_compulsory,
            scheduled_days: c.scheduled_days ?? 127,
          })),
          ...(removed.length > 0 ? { remove_campaign_slugs: removed } : {}),
        };
      });
      const data = await savePlan(payload);
      const rows = Array.isArray(data.seasons) ? data.seasons : seasons;
      setSeasons(rows);
      const saved: Record<string, Set<string>> = {};
      for (const s of rows) saved[s.id] = new Set(s.campaigns.map((c) => c.slug));
      savedSlugsRef.current = saved;
      setRemovedBySeason({});
      setNotice("Future seasons saved. They’ll activate automatically when due.");
    } catch (err) {
      setError(errorInfo(err, "Could not save future seasons."));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <InlineLoader label="Loading future seasons" />;
  }

  if (error && seasons.length === 0) {
    return (
      <ErrorStateSection
        info={error}
        title="Future seasons couldn’t load"
        body="Your planned future seasons couldn’t be loaded. Retry — nothing is changed yet."
        onRetry={() => {
          setLoading(true);
          setError(null);
          void load();
        }}
      />
    );
  }

  if (!active) {
    return (
      <p className="py-10 text-center text-[14px] font-medium text-slate-500">
        No future seasons yet.
      </p>
    );
  }

  const s = active;
  const activeTotal = s.campaigns.reduce((sum, c) => sum + (c.planned_minutes ?? 0), 0);
  const badgeCounts = s.campaigns.reduce(
    (acc, c) => {
      acc[badgeFor(c.slug, activeIndex)] += 1;
      return acc;
    },
    { "follow-up": 0, returns: 0, new: 0 } as Record<Badge, number>
  );
  const availableToAdd = PROJECT_ASCEND_CAMPAIGNS.filter(
    (c) => !s.campaigns.some((x) => x.slug === slugForRoadmapId(c.id))
  );
  const hasDates = Boolean(s.original_start_date || s.original_end_date || s.planned_eligible_days);
  const datesSummary = s.planned_eligible_days
    ? `${s.planned_eligible_days} eligible days`
    : s.original_start_date
      ? `Starts ${s.original_start_date}`
      : "No dates set";

  return (
    <div>
      {intro ? (
        <p className="text-[13.5px] font-medium leading-relaxed text-slate-500">
          Recommendations you can edit anytime, one season at a time. Dates are
          optional: a season with a start date activates that morning; without one
          it begins right after the previous season completes.
        </p>
      ) : null}

      {error ? (
        <div className="mt-4">
          <ErrorStateSection info={error} title="Couldn’t save" onRetry={() => void save()} />
        </div>
      ) : null}
      {notice ? (
        <p role="status" className="mt-4 rounded-[14px] border-2 border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] font-semibold text-emerald-700">
          {notice}
        </p>
      ) : null}

      {/* Pager */}
      <div className="mt-5 flex items-center gap-2">
        <button
          type="button"
          disabled={activeIndex === 0}
          onClick={() => goTo(activeIndex - 1)}
          aria-label="Previous season"
          className="min-h-[44px] shrink-0 rounded-[12px] border-2 border-slate-300 bg-white px-3.5 font-display text-[13px] font-extrabold text-[#102243] transition active:scale-[0.98] disabled:opacity-40"
        >
          ‹ Prev
        </button>
        <p className="min-w-0 flex-1 text-center font-display text-[13px] font-extrabold text-[#102243]" aria-live="polite">
          Season {seasonNumber(s.name, activeIndex + 2)} of {seasons.length} · {minutesLabel(activeTotal)} planned
        </p>
        <button
          type="button"
          disabled={activeIndex === seasons.length - 1}
          onClick={() => goTo(activeIndex + 1)}
          aria-label="Next season"
          className="min-h-[44px] shrink-0 rounded-[12px] border-2 border-slate-300 bg-white px-3.5 font-display text-[13px] font-extrabold text-[#102243] transition active:scale-[0.98] disabled:opacity-40"
        >
          Next ›
        </button>
      </div>
      <div className="mt-2.5 h-[6px] overflow-hidden rounded-full bg-slate-200" aria-hidden>
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#2f6fed] to-[#7c4dff] transition-all"
          style={{ width: `${((activeIndex + 1) / seasons.length) * 100}%` }}
        />
      </div>
      <p className="mt-1.5 text-center text-[11.5px] font-semibold text-slate-400">
        {badgeCounts["follow-up"] > 0 ? `${badgeCounts["follow-up"]} follow-up${badgeCounts["follow-up"] === 1 ? "" : "s"} · ` : ""}
        {badgeCounts.returns > 0 ? `${badgeCounts.returns} returning · ` : ""}
        {badgeCounts.new > 0 ? `${badgeCounts.new} new` : ""}
        {badgeCounts["follow-up"] === 0 && badgeCounts.returns === 0 && badgeCounts.new === 0 ? " " : ""}
      </p>

      <section
        key={s.id}
        ref={cardRef}
        aria-label={s.name}
        className="mt-3 rounded-[20px] border-2 border-slate-200 bg-white p-4 shadow-[0_4px_14px_rgba(15,23,42,0.05)]"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchStartX.current;
          touchStartX.current = null;
          if (start === null) return;
          const dx = (e.changedTouches[0]?.clientX ?? start) - start;
          if (dx <= -48) goTo(activeIndex + 1);
          else if (dx >= 48) goTo(activeIndex - 1);
        }}
      >
        <label className="block">
          <span className={labelCls}>Season name</span>
          <input
            className={`${inputCls} font-display text-[16px] font-extrabold`}
            value={s.name}
            onChange={(e) => updateSeason(s.id, { name: e.target.value })}
          />
        </label>
        <label className="mt-3 block">
          <span className={labelCls}>Objectives</span>
          <textarea
            className="mt-2 min-h-[64px] w-full resize-y rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 py-3 text-[14px] font-medium leading-relaxed text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white"
            value={s.objectives}
            onChange={(e) => updateSeason(s.id, { objectives: e.target.value })}
          />
        </label>

        <button
          type="button"
          aria-expanded={datesOpen}
          onClick={() => setDatesOpen((o) => !o)}
          className="mt-3 flex min-h-[44px] w-full items-center justify-between rounded-[12px] border-2 border-slate-200 bg-[#f8fafc] px-3.5 font-display text-[12.5px] font-extrabold text-[#102243]"
        >
          <span>Dates (optional)</span>
          <span className="font-semibold text-slate-400">
            {datesSummary} {datesOpen ? "▴" : "▾"}
          </span>
        </button>
        {datesOpen ? (
          <div className="mt-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className={labelCls}>Start date</span>
                <input
                  type="date"
                  className={inputCls}
                  min={new Date().toISOString().slice(0, 10)}
                  value={s.original_start_date ?? ""}
                  onChange={(e) => updateSeason(s.id, { original_start_date: e.target.value || null })}
                />
              </label>
              <label className="block">
                <span className={labelCls}>Deadline</span>
                <input
                  type="date"
                  className={inputCls}
                  min={s.original_start_date ?? undefined}
                  value={s.original_end_date ?? ""}
                  onChange={(e) => updateSeason(s.id, { original_end_date: e.target.value || null })}
                />
              </label>
            </div>
            <label className="mt-3 block">
              <span className={labelCls}>Planned eligible days</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                className={inputCls}
                value={s.planned_eligible_days ?? ""}
                onChange={(e) =>
                  updateSeason(s.id, {
                    planned_eligible_days: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="Leave blank to use dates"
              />
            </label>
            <p className="mt-1.5 text-[12px] font-medium leading-relaxed text-slate-400">
              If planned eligible days is set, the season ends after that many eligible days.
              Otherwise the start and deadline dates apply. Leave all blank for open-ended.
            </p>
          </div>
        ) : null}

        <p className="mt-4 font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400">
          Campaigns: at most 2 primary
        </p>
        <p className="mt-1 text-[12px] font-medium leading-relaxed text-slate-400">
          Compulsory commitments count toward daily fulfilment and streak rules.
          Repeats across seasons are normal: badges show follow-ups.
        </p>
        <div className="mt-2.5 space-y-2.5">
          {s.campaigns.map((c) => {
            const badge = BADGE_STYLE[badgeFor(c.slug, activeIndex)];
            return (
              <div key={c.slug} className="rounded-[14px] border border-slate-200 bg-slate-50/60 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <p className="min-w-0 flex-1 truncate font-display text-[14px] font-extrabold text-[#102243]">
                    {c.title}
                  </p>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="grid flex-1 grid-cols-2 gap-1 rounded-[10px] border border-slate-200 bg-white p-1" role="group" aria-label={`${c.title} mode`}>
                    {MODES.map((m) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={c.mode === m}
                        onClick={() => updateCampaign(s.id, c.slug, { mode: m })}
                        className={
                          c.mode === m
                            ? "rounded-[7px] bg-[#2456e6] px-1 py-1.5 font-display text-[10.5px] font-extrabold capitalize text-white"
                            : "rounded-[7px] px-1 py-1.5 font-display text-[10.5px] font-extrabold capitalize text-slate-500"
                        }
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <label className="flex shrink-0 items-center gap-1.5 text-[11.5px] font-bold text-slate-600">
                    <input
                      type="checkbox"
                      checked={c.is_compulsory}
                      onChange={(e) => updateCampaign(s.id, c.slug, { is_compulsory: e.target.checked })}
                      className="h-4 w-4 accent-[#2456e6]"
                    />
                    Compulsory
                  </label>
                  <label className="shrink-0 text-right">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={15}
                      max={480}
                      step={15}
                      className="h-[40px] w-[64px] rounded-[10px] border-2 border-slate-300 bg-white px-2 text-center font-display text-[14px] font-extrabold text-[#102243] outline-none focus:border-[#2456e6]"
                      value={c.planned_minutes ?? ""}
                      onChange={(e) =>
                        updateCampaign(s.id, c.slug, {
                          planned_minutes: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      aria-label={`${c.title} planned minutes per day`}
                    />
                    <span className="mt-0.5 block text-[9px] font-extrabold uppercase tracking-[0.07em] text-slate-400">
                      Min/day
                    </span>
                  </label>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <span className="mr-1 text-[10px] font-extrabold uppercase tracking-[0.07em] text-slate-400">Days</span>
                  {(["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const).map((label, idx) => {
                    const mask = c.scheduled_days ?? 127;
                    const on = Boolean((mask >> idx) & 1);
                    return (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={on}
                        aria-label={`${c.title}: toggle ${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][idx]}`}
                        onClick={() =>
                          updateCampaign(s.id, c.slug, {
                            scheduled_days: on ? mask & ~(1 << idx) : mask | (1 << idx),
                          })
                        }
                        className={
                          on
                            ? "grid h-7 w-7 place-items-center rounded-full bg-[#2456e6] text-[10px] font-extrabold text-white transition active:scale-95"
                            : "grid h-7 w-7 place-items-center rounded-full border border-slate-300 bg-white text-[10px] font-extrabold text-slate-400 transition active:scale-95"
                        }
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1 text-right">
                  <button
                    type="button"
                    disabled={s.campaigns.length <= 1}
                    onClick={() => removeCampaign(s.id, c.slug)}
                    className="text-[11.5px] font-extrabold text-slate-400 underline-offset-2 transition hover:text-rose-500 disabled:opacity-40"
                  >
                    Remove from this season
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {availableToAdd.length > 0 ? (
          showAdd ? (
            <div className="mt-3 rounded-[14px] border-2 border-dashed border-slate-300 bg-white/60 p-3">
              <p className="font-display text-[12.5px] font-extrabold text-[#102243]">Add a campaign to this season</p>
              <div className="mt-2 space-y-1.5">
                {availableToAdd.map((c) => (
                  <div key={c.id} className="flex items-center gap-2 rounded-[10px] bg-white px-2.5 py-2 shadow-[0_2px_8px_rgba(15,23,42,0.05)]">
                    <p className="min-w-0 flex-1 font-display text-[13px] font-extrabold text-[#102243]">{c.title}</p>
                    <button
                      type="button"
                      onClick={() => addCampaign(s.id, c.id)}
                      className="min-h-[34px] shrink-0 rounded-[9px] bg-[#e8f0fe] px-3.5 font-display text-[11.5px] font-extrabold text-[#2456e6] transition active:scale-[0.98]"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="mt-2 text-[12px] font-extrabold text-slate-400 underline-offset-2 hover:text-slate-600"
              >
                Done adding
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="mt-3 min-h-[44px] w-full rounded-[12px] border-2 border-dashed border-slate-300 bg-white/60 font-display text-[12.5px] font-extrabold text-[#2456e6]"
            >
              + Add a campaign to this season
            </button>
          )
        ) : null}
      </section>

      <div className="sticky bottom-3 z-10 mt-5 flex gap-3 rounded-[16px] border-2 border-slate-200 bg-white/95 p-2 shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur">
        <button
          type="button"
          disabled={busy}
          onClick={() => void save()}
          className="min-h-[50px] flex-1 rounded-[12px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] font-display text-[14.5px] font-extrabold text-white shadow-[0_10px_22px_rgba(36,86,230,0.35)] active:scale-[0.99] disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save future seasons"}
        </button>
        {onDone ? (
          <button
            type="button"
            onClick={onDone}
            className="min-h-[50px] shrink-0 rounded-[12px] border-2 border-slate-300 bg-white px-4 font-display text-[13.5px] font-extrabold text-slate-600 active:bg-slate-50"
          >
            {doneLabel}
          </button>
        ) : null}
      </div>
      <p className="mt-3 text-center text-[12px] font-medium text-slate-400">
        Flipping between season cards keeps your edits. Continue without saving discards unsaved edits.
      </p>
      <p className="mt-1 text-center text-[12px] font-medium text-slate-400">
        Skipping is fine too. The saved recommendations stay as your starting point.
      </p>
    </div>
  );
}
