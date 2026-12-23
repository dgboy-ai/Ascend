"use client";

/*
 * Route error boundary (Next.js app/error.tsx): catches render/runtime errors
 * in any page below the root layout and shows a designed recovery screen
 * instead of a crash/blank page. `reset()` retries the failed segment.
 */

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <main className="flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center border-x-2 border-slate-300 bg-gradient-to-b from-white via-[#f8fafc] to-[#f1f5fa] px-6 py-10 text-center shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        <span aria-hidden className="grid h-16 w-16 place-items-center rounded-[20px] border-2 border-red-200 bg-red-50 text-[28px] shadow-sm">
          ⚠
        </span>
        <h1 className="mt-5 font-display text-[24px] font-extrabold leading-tight text-[#0b1b3a]">
          Something went wrong
        </h1>
        <p className="mt-2.5 max-w-[320px] text-[14px] font-medium leading-relaxed text-slate-500">
          This screen hit an unexpected error. Your saved data on the server is safe —
          try again, and if it keeps happening, note the detail below.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 min-h-[52px] w-full rounded-[15px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] px-6 font-display text-[15px] font-extrabold text-white shadow-[0_10px_22px_rgba(36,86,230,0.35)] active:scale-[0.99]"
        >
          Try again
        </button>
        <a
          href="/"
          className="mt-2.5 flex min-h-[48px] w-full items-center justify-center rounded-[14px] border-2 border-slate-300 bg-white px-6 font-display text-[14px] font-extrabold text-slate-600 active:bg-slate-50"
        >
          Go to Today
        </a>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="mt-2.5 min-h-[48px] w-full rounded-[14px] border-2 border-slate-300 bg-white px-6 font-display text-[14px] font-extrabold text-slate-600 active:bg-slate-50"
        >
          Go back
        </button>
        <details className="mt-6 w-full text-left">
          <summary className="cursor-pointer text-center font-display text-[12px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
            Technical detail
          </summary>
          <p className="mt-2 break-words rounded-[12px] border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-[11px] leading-relaxed text-slate-500">
            {error.message}
            {error.digest ? `\nID: ${error.digest}` : ""}
          </p>
        </details>
        <p className="mt-6 font-serif text-[14px] italic text-slate-400">“One punch. A thousand times.”</p>
      </main>
    </div>
  );
}
