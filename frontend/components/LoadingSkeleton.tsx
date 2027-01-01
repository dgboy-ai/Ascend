"use client";

/* Shared loading UI (owner request 2026-12-25): one consistent system for
 * every page — a branded spinning ring (transform-only animation, GPU
 * composited via .ascend-ring in globals.css — no repaint lag) plus gentle
 * skeleton placeholders behind it. Purely presentational. */

export function AscendSpinner({ size = 56 }: { size?: number }) {
  return <AscendDrawLogo size={size} />;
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

function AscendDrawLogo({ size = 56 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" style={{ width: size, height: size }} fill="none" aria-hidden>
      <defs>
        <linearGradient id="ascendDrawGrad" x1="6" y1="36" x2="42" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2456e6" />
          <stop offset="100%" stopColor="#7c4dff" />
        </linearGradient>
      </defs>
      <path
        d="M8 35 L18 19 L25 27 L33 13 L40 35 Z"
        stroke="#cbd5e1"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 35 L18 19 L25 27 L33 13 L40 35 Z"
        stroke="url(#ascendDrawGrad)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ascend-logo-draw"
      />
    </svg>
  );
}

export function SkeletonRows(_props: { count?: number; className?: string }) {
  return null;
}

export function SkeletonFormFields(_props: { count?: number }) {
  return null;
}

/** Full-page splash used by Today/onboarding bootstrap and the route-level
 * loading.tsx so first paint looks identical everywhere. */
export function PageSplash({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <div className="ascend-bg-pattern flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 px-6 py-10 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        <div role="status" aria-label={label} className="flex flex-1 flex-col items-center justify-center">
          <svg viewBox="0 0 48 48" className="h-16 w-16" fill="none">
            <defs>
              <linearGradient id="ascendDrawGrad" x1="6" y1="36" x2="42" y2="12" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2456e6" />
                <stop offset="100%" stopColor="#7c4dff" />
              </linearGradient>
            </defs>
            <path
              d="M8 35 L18 19 L25 27 L33 13 L40 35 Z"
              stroke="#cbd5e1"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8 35 L18 19 L25 27 L33 13 L40 35 Z"
              stroke="url(#ascendDrawGrad)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ascend-logo-draw"
            />
          </svg>
          <p className="mt-4 bg-gradient-to-r from-[#12275a] via-[#2456e6] to-[#6d4aff] bg-clip-text font-display text-[28px] font-extrabold tracking-[-0.02em] text-transparent" aria-hidden>
            Ascend
          </p>
          <p className="mt-1.5 font-display text-[11px] font-extrabold uppercase tracking-[0.22em] text-slate-400" aria-hidden>
            {label}…
          </p>
        </div>
      </div>
    </div>
  );
}
