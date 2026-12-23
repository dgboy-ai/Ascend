import Link from "next/link";

/* Branded 404 for unknown routes: explains, then offers the two useful exits
 * (Today when signed in, Sign in otherwise both land correctly via bootstrap). */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <main className="flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center border-x-2 border-slate-300 bg-gradient-to-b from-white via-[#f8fafc] to-[#f1f5fa] px-6 py-10 text-center shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        <p className="font-display text-[56px] font-extrabold leading-none text-[#2456e6]">404</p>
        <h1 className="mt-4 font-display text-[24px] font-extrabold leading-tight text-[#0b1b3a]">
          This path doesn’t exist
        </h1>
        <p className="mt-2.5 max-w-[320px] text-[14px] font-medium leading-relaxed text-slate-500">
          The page you’re looking for isn’t part of Ascend. Head back to Today — your
          missions and progress are right where you left them.
        </p>
        <Link
          href="/"
          className="mt-6 flex min-h-[52px] w-full items-center justify-center rounded-[15px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] px-6 font-display text-[15px] font-extrabold text-white shadow-[0_10px_22px_rgba(36,86,230,0.35)] active:scale-[0.99]"
        >
          Go to Today
        </Link>
        <Link
          href="/login"
          className="mt-2.5 flex min-h-[48px] w-full items-center justify-center rounded-[14px] border-2 border-slate-300 bg-white px-6 font-display text-[14px] font-extrabold text-slate-600 active:bg-slate-50"
        >
          Sign in
        </Link>
        <p className="mt-6 font-serif text-[14px] italic text-slate-400">“One punch. A thousand times.”</p>
      </main>
    </div>
  );
}
