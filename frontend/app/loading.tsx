/* Navigation fallback (Next.js app/loading.tsx): branded splash while a route
 * segment suspends. Pages still render their own richer loading states once
 * data fetching starts; this covers the gap before hydration. */
export default function Loading() {
  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <main className="flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center border-x-2 border-slate-300 bg-gradient-to-b from-white via-[#f8fafc] to-[#f1f5fa] px-6 py-10 text-center shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        <span
          aria-hidden
          className="grid h-16 w-16 place-items-center rounded-[20px] bg-gradient-to-br from-[#2f6fed] to-[#2456e6] font-display text-[26px] font-extrabold text-white shadow-[0_10px_24px_rgba(36,86,230,0.35)]"
        >
          A
        </span>
        <p className="mt-5 font-display text-[15px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
          Loading…
        </p>
      </main>
    </div>
  );
}
