"use client";

/* Future-seasons planner: Seasons 02-07 prefilled recommendations, fully
 * editable before their time. Dates are optional (a planned season with no
 * start date activates right after the previous one completes; a dated one
 * activates on that date). Saves atomically via PUT /onboarding/plan —
 * sequential, non-overlapping dates and at most 2 primary campaigns are
 * enforced server-side and mirrored here for instant feedback. */

import { useEffect, useState } from "react";
import {
  ErrorStateSection,
  errorInfo,
  type ErrorInfo,
} from "@/components/ErrorState";
import {
  getPlan,
  savePlan,
  type OnboardingSeason,
  type PlanSeasonInput,
} from "@/lib/api";

const labelCls =
  "block font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400";
const inputCls =
  "mt-2 h-[50px] w-full rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 text-[15px] font-semibold text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white";
const MODES = ["primary", "continuous", "accountability"] as const;

type Props = {
  onDone?: () => void;
  doneLabel?: string;
};

export default function SeasonPlanner({ onDone, doneLabel = "Done" }: Props) {
  const [seasons, setSeasons] = useState<OnboardingSeason[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ErrorInfo | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const data = await getPlan();
      setSeasons(Array.isArray(data.seasons) ? data.seasons : []);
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

  async function save() {
    if (busy) return;
    for (const s of seasons) {
      if (s.campaigns.filter((c) => c.mode === "primary").length > 2) {
        setError({
          status: 0,
          kind: "validation",
          message: `${s.name} has more than two primary campaigns — a season has at most two.`,
        });
        return;
      }
      if (s.original_start_date && s.original_end_date && s.original_end_date < s.original_start_date) {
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
      const payload: PlanSeasonInput[] = seasons.map((s) => ({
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
        })),
      }));
      const data = await savePlan(payload);
      setSeasons(Array.isArray(data.seasons) ? data.seasons : seasons);
      setNotice("Future seasons saved. They’ll activate automatically when due.");
    } catch (err) {
      setError(errorInfo(err, "Could not save future seasons."));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <p className="py-10 text-center font-display text-[13px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
        Loading future seasons…
      </p>
    );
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

  return (
    <div>
      <p className="text-[13.5px] font-medium leading-relaxed text-slate-500">
        These are recommendations — edit anything, or leave them as-is. Dates are
        optional: a season with a start date activates that morning; without one it
        begins right after the previous season completes.
      </p>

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

      <div className="mt-5 space-y-5">
        {seasons.map((s) => (
          <section
            key={s.id}
            aria-label={s.name}
            className="rounded-[20px] border-2 border-slate-200 bg-white p-4 shadow-[0_4px_14px_rgba(15,23,42,0.05)]"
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
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block">
                <span className={labelCls}>Start date (optional)</span>
                <input
                  type="date"
                  className={inputCls}
                  min={new Date().toISOString().slice(0, 10)}
                  value={s.original_start_date ?? ""}
                  onChange={(e) => updateSeason(s.id, { original_start_date: e.target.value || null })}
                />
              </label>
              <label className="block">
                <span className={labelCls}>Deadline (optional)</span>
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
              <span className={labelCls}>Planned eligible days (optional)</span>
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

            <p className="mt-4 font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400">
              Campaigns — at most 2 primary
            </p>
            <div className="mt-2 space-y-2.5">
              {s.campaigns.map((c) => (
                <div key={c.slug} className="rounded-[14px] border border-slate-200 bg-slate-50/60 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <p className="min-w-0 flex-1 truncate font-display text-[14px] font-extrabold text-[#102243]">
                      {c.title}
                    </p>
                    <label className="flex shrink-0 items-center gap-1.5 text-[11.5px] font-bold text-slate-600">
                      <input
                        type="checkbox"
                        checked={c.is_compulsory}
                        onChange={(e) => updateCampaign(s.id, c.slug, { is_compulsory: e.target.checked })}
                        className="h-4 w-4 accent-[#2456e6]"
                      />
                      Compulsory
                    </label>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="grid flex-1 grid-cols-3 gap-1 rounded-[10px] border border-slate-200 bg-white p-1" role="group" aria-label={`${c.title} mode`}>
                      {MODES.map((m) => (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={c.mode === m}
                          onClick={() => updateCampaign(s.id, c.slug, { mode: m })}
                          className={
                            c.mode === m
                              ? "rounded-[7px] bg-[#2456e6] px-1 py-1.5 font-display text-[10.5px] font-extrabold text-white"
                              : "rounded-[7px] px-1 py-1.5 font-display text-[10.5px] font-extrabold text-slate-500"
                          }
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <label className="shrink-0 text-right">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={15}
                        max={480}
                        step={15}
                        className="h-[40px] w-[72px] rounded-[10px] border-2 border-slate-300 bg-white px-2 text-center font-display text-[14px] font-extrabold text-[#102243] outline-none focus:border-[#2456e6]"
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
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => void save()}
          className="min-h-[54px] flex-1 rounded-[15px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] font-display text-[15.5px] font-extrabold text-white shadow-[0_10px_22px_rgba(36,86,230,0.35)] active:scale-[0.99] disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save future seasons"}
        </button>
        {onDone ? (
          <button
            type="button"
            onClick={onDone}
            className="min-h-[54px] rounded-[15px] border-2 border-slate-300 bg-white px-5 font-display text-[14.5px] font-extrabold text-slate-600 active:bg-slate-50"
          >
            {doneLabel}
          </button>
        ) : null}
      </div>
      <p className="mt-3 text-center text-[12px] font-medium text-slate-400">
        Skipping is fine too — the recommendations stay saved as your starting point.
      </p>
    </div>
  );
}
