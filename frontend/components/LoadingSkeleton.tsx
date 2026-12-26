"use client";

/* Shared loading UI (owner request 2026-12-25): one consistent system for
 * every page — a branded spinning ring (transform-only animation, GPU
 * composited via .ascend-ring in globals.css — no repaint lag) plus gentle
 * skeleton placeholders behind it. Purely presentational. */

export function AscendSpinner({ size = 72 }: { size?: number }) {
  return (
    <div aria-hidden className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="ascend-ring absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(47,111,237,0.12) 90deg, rgba(124,77,255,0.55) 190deg, #2f6fed 290deg, #2456e6 360deg)",
          WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 5px))",
          mask: "radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 5px))",
        }}
      />
      <div className="absolute inset-[7px] grid place-items-center rounded-full bg-white shadow-[inset_0_0_0_2px_#e8f0fe]">
        <svg viewBox="0 0 24 24" fill="none" stroke="#2456e6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ width: size * 0.38, height: size * 0.38 }} aria-hidden>
          <path d="M3 20h18L14.5 6.5 19 12l-3.5-4L9 14l-2.5-3L3 20Z" />
        </svg>
      </div>
    </div>
  );
}

export function InlineLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="flex flex-col items-center py-10">
      <AscendSpinner size={56} />
      <p className="mt-3 font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-400" aria-hidden>
        {label}…
      </p>
    </div>
  );
}

function Block({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-[14px] bg-slate-200/80 motion-reduce:animate-none ${className}`} />;
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`rounded-[18px] border-2 border-slate-200 bg-white px-5 py-5 shadow-[0_6px_18px_rgba(15,23,42,0.07)] ${className}`}
    >
      <Block className="h-4 w-2/5" />
      <Block className="mt-3 h-3 w-3/5" />
      <Block className="mt-2 h-3 w-1/3" />
    </div>
  );
}

export function SkeletonRows({ count = 3, className = "" }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonFormFields({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} aria-hidden>
          <Block className="h-3 w-24" />
          <Block className="mt-2 h-[52px] w-full" />
        </div>
      ))}
    </div>
  );
}

/** Full-page splash used by Today/onboarding bootstrap and the route-level
 * loading.tsx so first paint looks identical everywhere. */
export function PageSplash({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <div className="flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 bg-gradient-to-b from-white via-[#f8fafc] to-[#f1f5fa] px-6 py-10 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        <div role="status" aria-label={label} className="flex flex-1 flex-col items-center justify-center">
          <AscendSpinner size={84} />
          <p className="mt-5 bg-gradient-to-r from-[#12275a] to-[#2456e6] bg-clip-text font-display text-[26px] font-extrabold tracking-[-0.02em] text-transparent" aria-hidden>
            Ascend
          </p>
          <p className="mt-1.5 font-display text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-400" aria-hidden>
            {label}…
          </p>
          <div aria-hidden className="mt-8 w-full space-y-3">
            <Block className="h-[52px] w-full" />
            <Block className="h-[52px] w-full" />
            <Block className="h-[52px] w-2/3" />
          </div>
        </div>
      </div>
    </div>
  );
}
