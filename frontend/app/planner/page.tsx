"use client";

/* Future-seasons planner (standalone route from Campaigns): edit the planned
 * Seasons 02-07 — names, objectives, optional dates, campaign roles/minutes.
 * Saved atomically; seasons activate automatically when due. */

import { useRouter } from "next/navigation";
import SubPage from "@/components/SubPage";
import SeasonPlanner from "@/components/SeasonPlanner";

export default function PlannerPage() {
  const router = useRouter();
  return (
    <SubPage title="Future seasons" subtitle="Seasons 02-07 — plan ahead, activate automatically">
      <div className="mt-5">
        <SeasonPlanner doneLabel="Done" onDone={() => router.push("/campaigns")} />
      </div>
    </SubPage>
  );
}
