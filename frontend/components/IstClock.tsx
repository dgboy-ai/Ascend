"use client";

/*
 * Isolated IST clock pieces. Previously Today/Monitor held a `now` state
 * ticking every second at page level, re-rendering the entire page tree each
 * tick. These components own their tick locally so only the text nodes update.
 */

import { useEffect, useState } from "react";

function istHour24(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hourCycle: "h12",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const hour = Number(get("hour"));
  const dayPeriod = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hourCycle: "h12",
  }).format(date).slice(-2).toUpperCase();
  if (dayPeriod === "AM") return hour % 12;
  return (hour % 12) + 12;
}

/** Tick-only hook for pages that need the current instant in computations
 * (e.g. Monitor's today key). Defaults to 30s: date-level displays don't
 * need per-second renders. */
export function useIstNow(intervalMs = 30000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

/** Today header: IST date line + greeting. Owns its own 1s tick locally. */
export function IstClock({ name = "" }: { name?: string }) {
  const now = useIstNow(1000);
  if (!now) {
    return (
      <>
        <p className="mt-5 text-[12.5px] font-medium tabular-nums tracking-[0.01em] text-slate-500">{" "}</p>
        <h1 className="mt-1.5 font-display text-[24px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[#0b1b3a]">{" "}</h1>
      </>
    );
  }
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h12",
  }).formatToParts(now);
  const part = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const dateLine = `${part("weekday")}, ${part("day")} ${part("month")} ${part("year")} · ${part("hour")}:${part("minute")} ${part("dayPeriod").toUpperCase()}`;
  const h24 = istHour24(now);
  const word = h24 >= 5 && h24 < 12 ? "Good morning" : h24 >= 12 && h24 < 17 ? "Good afternoon" : h24 >= 17 && h24 < 21 ? "Good evening" : "Hello";
  return (
    <>
      <p className="mt-5 text-[12.5px] font-medium tabular-nums tracking-[0.01em] text-slate-500">
        {`${dateLine} IST`}
      </p>
      <h1 className="mt-1.5 font-display text-[24px] font-extrabold leading-[1.2] tracking-[-0.01em] text-[#0b1b3a]">
        {name ? `${word}, ${name}.` : `${word}.`}
      </h1>
    </>
  );
}

/** Elapsed-time label with its own local tick; parent pages don't re-render. */
export function ElapsedLabel({ startedAt, finishedAt }: { startedAt: string | null; finishedAt: string | null }) {
  const now = useIstNow(1000);
  if (!startedAt) return <>0m</>;
  const end = finishedAt ? new Date(finishedAt) : now;
  if (!end) return <>0m</>;
  const minutes = Math.max(0, Math.floor((end.getTime() - new Date(startedAt).getTime()) / 60000));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return <>{h > 0 ? `${h}h ${m}m` : `${m}m`}</>;
}
