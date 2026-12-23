"use client";

/* Future-seasons planner (standalone route from Campaigns): edit the planned
 * Seasons 02-07 — names, objectives, optional dates, campaign roles/minutes.
 * Saved atomically; seasons activate automatically when due. */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SubPage from "@/components/SubPage";
import SeasonPlanner from "@/components/SeasonPlanner";
import { getBootstrap, type OnboardingSeason } from "@/lib/api";

export default function PlannerPage() {
  const router = useRouter();
  const [current, setCurrent] = useState<OnboardingSeason | null>(null);

  useEffect(() => {
    getBootstrap()
      .then((b) => setCurrent(b.onboarding?.season ?? null))
      .catch(() => undefined);
  }, []);

  return (
    <SubPage title="Future seasons" subtitle="Seasons 02-07 — plan ahead, activate automatically">
      {current ? (
        <section className="mt-5 rounded-[18px] border-2 border-slate-200 bg-white p-4 shadow-[0_4px_14px_rgba(15,23,42,0.05)]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[#2456e6]">
            Current season ({current.status})
          </p>
          <p className="mt-1 font-display text-[16px] font-extrabold text-[#102243]">{current.name}</p>
          <p className="mt-0.5 text-[12.5px] font-medium text-slate-500">
            {current.activation_date
              ? `Started ${current.activation_date}`
              : current.original_start_date
                ? `Starts ${current.original_start_date}`
                : "Start date not finalized"}
            {current.original_end_date ? ` → ${current.original_end_date}` : ""}
          </p>
          <p className="mt-1.5 text-[12.5px] font-medium leading-relaxed text-slate-500">
            Planned seasons below must start after this season ends — the save check
            enforces sequential, non-overlapping dates.
          </p>
        </section>
      ) : null}
      <div className="mt-5">
        <SeasonPlanner doneLabel="Done" onDone={() => router.push("/campaigns")} />
      </div>
    </SubPage>
  );
}
