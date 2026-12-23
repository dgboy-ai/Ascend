"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import BottomNav from "@/components/BottomNav";
import SiteHeader from "@/components/SiteHeader";

const BackIcon = () => (
  <svg fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className="h-[20px] w-[20px]">
    <path d="m12 19-7-7 7-7M19 12H5" />
  </svg>
);

export default function SubPage({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 bg-gradient-to-b from-white via-[#f8fafc] to-[#f1f5fa] shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        <SiteHeader />
        <main className="flex-1 px-5 pb-32">
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              aria-label="Go back"
              onClick={() => router.back()}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-slate-200 bg-white text-[#12275a] shadow-sm active:bg-slate-50"
            >
              <BackIcon />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-[22px] font-extrabold leading-[1.2] tracking-[-0.015em] text-[#0b1b3a]">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-0.5 text-[13px] font-medium leading-[1.35] text-slate-500">{subtitle}</p>
              ) : null}
            </div>
          </div>
          {children}
        </main>
        <BottomNav active={null} />
      </div>
    </div>
  );
}
