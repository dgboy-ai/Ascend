"use client";

/*
 * Shared expandable campaign card for the Master Roadmap page and onboarding.
 * Data: frontend/lib/roadmap.ts (canonical). Expand/collapse is animated with
 * the grid-rows technique so the detail panel grows smoothly.
 */

import type { RoadmapCampaign } from "@/lib/roadmap";

const CheckIcon = () => (
  <svg fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-[#1faa59]">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className={`h-[18px] w-[18px] transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export default function RoadmapCampaignCard({
  campaign: c,
  open,
  onToggle,
}: {
  campaign: RoadmapCampaign;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <article
      className={`cv-auto relative overflow-hidden rounded-[20px] border-2 bg-white shadow-[0_8px_22px_rgba(15,23,42,0.08)] transition-colors duration-300 ${
        open ? "border-[#b9d2ff]" : "border-slate-300"
      }`}
    >
      <span aria-hidden className={`absolute inset-y-0 left-0 w-[7px] bg-gradient-to-b ${c.accent}`} />
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`campaign-${c.id}`}
        onClick={onToggle}
        className="flex w-full items-center gap-3.5 p-4 pl-5 text-left active:bg-slate-50"
      >
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-[12px] border-2 border-white text-[20px] shadow-sm ring-1 ring-slate-900/10 ${c.tint}`} aria-hidden>
          {c.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-extrabold uppercase leading-[1.3] tracking-[0.1em] text-slate-400">
            Campaign {c.numeral}
          </span>
          <span className="block font-display text-[16.5px] font-extrabold leading-[1.25] text-[#102243]">
            {c.title}
          </span>
          <span className="mt-0.5 block break-words text-[12.5px] font-medium leading-[1.4] text-slate-500">
            {c.summary}
          </span>
        </span>
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300 ${open ? "border-[#b9d2ff] bg-[#eef3ff] text-[#2456e6]" : "border-slate-200 bg-slate-50 text-slate-400"}`} aria-hidden>
          <ChevronIcon open={open} />
        </span>
      </button>

      {/* Instant expand (no height animation): grid-rows animation forced
          full layout every frame and lagged on phones. Content mounts only
          when open; the chevron rotation stays cheap/transform-only. */}
      {open ? (
          <div
            id={`campaign-${c.id}`}
            className="mx-4 mb-4 min-w-0 rounded-2xl border-2 border-slate-200 bg-slate-50/80 p-3.5"
          >
            <p className="break-words text-[13px] font-medium leading-[1.55] text-slate-600">{c.objective}</p>
            <div className="mt-3.5 flex items-center justify-between gap-2">
              <h3 className="text-[11px] font-extrabold uppercase leading-[1.3] tracking-[0.09em] text-slate-400">
                Curriculum
              </h3>
              <span className="rounded-full border border-slate-200 bg-white px-2 py-[2px] text-[10.5px] font-bold tabular-nums text-slate-400">
                {c.areas.length} areas
              </span>
            </div>
            <ul className="mt-2 space-y-2">
              {c.areas.map((a) => {
                // CampusX level rows ("L4 · RAG — topic, topic, …") render as
                // badge + title + topic chips so they stay scannable on phone
                // instead of one dense comma paragraph.
                const level = a.match(/^(L\d+) · ([^—]+) — (.+)$/);
                if (level) {
                  const [, badge, title, topicList] = level;
                  const topics = topicList.split(", ").map((t) => t.trim()).filter(Boolean);
                  return (
                    <li key={a} className="rounded-[12px] border border-slate-200 bg-white px-3 py-2.5 shadow-sm">
                      <span className="flex items-center gap-2">
                        <span aria-hidden className={`rounded-md bg-gradient-to-r px-1.5 py-0.5 font-display text-[11px] font-extrabold text-white ${c.accent}`}>
                          {badge}
                        </span>
                        <span className="font-display text-[13px] font-extrabold leading-tight text-[#102243]">{title.trim()}</span>
                      </span>
                      <span className="mt-2 flex flex-wrap gap-1.5">
                        {topics.map((topic) => (
                          <span key={topic} className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold leading-tight text-slate-600">
                            {topic}
                          </span>
                        ))}
                      </span>
                    </li>
                  );
                }
                return (
                  <li key={a} className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 shadow-sm">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#dcf5e3] text-[#12805c]" aria-hidden>
                      <CheckIcon />
                    </span>
                    <span className="min-w-0 break-words text-[12.5px] font-medium leading-[1.4] text-slate-600">{a}</span>
                  </li>
                );
              })}
            </ul>
            {c.note ? (
              <p className="mt-3 rounded-lg border-2 border-[#c7dbff] bg-[#eef3ff] px-3 py-2.5 text-[12px] font-semibold leading-[1.45] text-[#2456e6]">
                {c.note}
              </p>
            ) : null}
          </div>
      ) : null}
    </article>
  );
}
