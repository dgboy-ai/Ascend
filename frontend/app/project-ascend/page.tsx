"use client";

import Link from "next/link";
import { useState } from "react";
import SubPage from "@/components/SubPage";
import RoadmapCampaignCard from "@/components/RoadmapCampaignCard";
import { PROJECT_ASCEND_CAMPAIGNS } from "@/lib/roadmap";

/*
 * Project Ascend: the complete TEN-campaign master roadmap (docs/CURRICULUM.md).
 * This page defines WHAT to learn. Season scheduling (WHEN) lives on Campaigns
 * and is planned separately: season dates/durations are NOT finalized here.
 * Original stage windows appear only in the collapsed historical reference.
 */

const HISTORICAL_WINDOWS = [
  { stage: "Prologue: Protect Academics", window: "1–21 Dec 2026 (originally)" },
  { stage: "Independent Programmer", window: "22 Dec 2026 – 15 Jan 2027" },
  { stage: "Pattern Hunter", window: "16 Jan – 15 Feb 2027" },
  { stage: "Algorithm Strategist", window: "16 Feb – 15 Mar 2027" },
  { stage: "Advanced Problem Solver", window: "16 Mar – 30 Apr 2027" },
  { stage: "Placement Warrior", window: "May – Jun 2027" },
  { stage: "Campus Challenger", window: "Jul – Aug 2027" },
  { stage: "Production Engineer", window: "Sep – Oct 2027" },
  { stage: "Amazon Challenger", window: "Nov – Dec 2027" },
  { stage: "Professional Engineer", window: "Jan – May 2028" },
] as const;

export default function ProjectAscendPage() {
  const [expandedId, setExpandedId] = useState<string | null>("foundation");

  return (
    <SubPage title="Project Ascend" subtitle="Eleven campaigns · one direction · target May 2028">
      {/* Motivational hero */}
      <section className="relative mt-5 overflow-hidden rounded-[24px] border-2 border-[#2b3f8f] bg-gradient-to-br from-[#0b1b4d] via-[#1d3a9e] to-[#6d3df5] p-5 shadow-[0_16px_38px_rgba(29,58,158,0.35)]">
        <span aria-hidden className="absolute -left-8 -top-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <span aria-hidden className="absolute -right-6 top-10 h-24 w-24 rounded-full bg-fuchsia-300/25 blur-2xl" />
        <svg aria-hidden viewBox="0 0 430 70" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-14 w-full opacity-40">
          <path d="M3 70 9.5 16l3.2 5.2L14.8 18l6.2 14H3Z" fill="#ffffff" transform="translate(310 24) scale(1.5)" />
          <path d="M0 70 120 30 220 52 330 24 430 44 V70 Z" fill="rgba(255,255,255,0.28)" />
        </svg>
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-extrabold uppercase leading-[1.3] tracking-[0.12em] text-blue-200">
              Target · May 2028
            </p>
            <span className="day-pill-glow inline-flex shrink-0 items-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-[3px] font-display text-[12px] font-extrabold tracking-wide text-white ring-1 ring-white/60">
              🎯 May 2028
            </span>
          </div>
          <p className="mt-3 font-serif text-[20px] italic leading-[1.4] text-white">
            “One punch. A thousand times.”
          </p>
          <p className="mt-2 max-w-[320px] text-[13px] font-medium leading-[1.5] text-blue-100/90">
            Build → Learn → Practise → Validate → Reflect → Improve → Repeat.
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {["DSA Mastery", "AI Engineering", "Communication & Leadership", "AWS Cloud", "+ 6 more campaigns"].map((chip) => (
              <span key={chip} className="rounded-full border border-white/35 bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                {chip}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap vs schedule */}
      <div className="mt-4 flex items-start gap-3 rounded-[18px] border-2 border-[#f2c879] bg-[#fff9ec] p-4 shadow-sm">
        <span className="mt-0.5 shrink-0 text-[16px] leading-[1.3] text-amber-600" aria-hidden>🧭</span>
        <p className="text-[13px] font-medium leading-[1.5] text-amber-900">
          <span className="font-extrabold">Roadmap ≠ schedule.</span> This page defines{" "}
          <span className="font-extrabold">what</span> to learn across all eleven campaigns.{" "}
          <span className="font-extrabold">Seasons decide when</span>. Each season contains selected
          portions of several campaigns in parallel, with its own approved dates. Those dates are
          not finalized here. See the active season on the{" "}
          <Link href="/campaigns" className="font-extrabold text-[#2456e6] underline underline-offset-2">Campaigns page</Link>.
        </p>
      </div>

      {/* Ten campaigns */}
      <div className="mt-6 space-y-3.5">
        {PROJECT_ASCEND_CAMPAIGNS.map((c) => (
          <RoadmapCampaignCard
            key={c.id}
            campaign={c}
            open={expandedId === c.id}
            onToggle={() => setExpandedId(expandedId === c.id ? null : c.id)}
          />
        ))}
      </div>

      {/* Historical planning windows: reference only, not a schedule */}
      <details className="group mt-6 rounded-[18px] border-2 border-dashed border-slate-300 bg-white/70 p-4 shadow-sm">
        <summary className="cursor-pointer list-none font-display text-[13.5px] font-extrabold text-slate-600 marker:hidden">
          Original planning windows <span className="font-sans text-[11.5px] font-semibold text-slate-400">(historical reference · not approved deadlines)</span>
        </summary>
        <ul className="mt-3 space-y-1.5 border-t-2 border-slate-100 pt-3">
          {HISTORICAL_WINDOWS.map((s) => (
            <li key={s.stage} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[12.5px]">
              <span className="min-w-0 break-words font-semibold text-slate-500">{s.stage}</span>
              <span className="shrink-0 font-display font-bold tabular-nums text-slate-400">{s.window}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11.5px] font-medium italic leading-[1.45] text-slate-400">
          These were the original estimates from the first roadmap draft. Season durations,
          grouping, and curriculum allocation are planned separately and approved before use.
        </p>
      </details>

      <p className="mt-5 text-center font-serif text-[14px] italic leading-[1.5] text-slate-400">
        One campaign at a time. One day at a time.
      </p>
    </SubPage>
  );
}
