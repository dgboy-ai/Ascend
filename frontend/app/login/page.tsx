"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ApiError, getBootstrap, login, registerOwner, resetPassword } from "@/lib/api";
import { takeReturnTo } from "@/lib/unsaved";

function safeNext(raw: string | null): string | null {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : null;
}

const LOGO_PATH =
  "M3 20h18L14.5 6.5 19 12l-3.5-4L9 14l-2.5-3L3 20Z";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const nextRef = useRef<string | null>(null);

  // Session-expiry return path (?next=…&expired=1 from the 401 handler), and
  // already-signed-in users skip this page entirely.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    nextRef.current = safeNext(params.get("next"));
    if (params.get("expired") === "1") {
      setNotice("Session expired — sign in again. Any unsaved work on this device was kept.");
    }
    let cancelled = false;
    getBootstrap()
      .then(() => {
        if (!cancelled) router.replace(nextRef.current ?? takeReturnTo() ?? "/");
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === "reset") {
        if (password !== confirmPassword) {
          setError("New password and confirmation do not match.");
          return;
        }
        await resetPassword(email, recoveryCode, password);
        setMode("login");
        setPassword("");
        setConfirmPassword("");
        setRecoveryCode("");
        setNotice("Password changed. Sign in with your new password.");
        return;
      }
      if (mode === "register") {
        await registerOwner(email, password, displayName);
      } else {
        await login(email, password);
      }
      router.replace(nextRef.current ?? takeReturnTo() ?? "/");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && mode === "register") {
        setError("Registration is closed. Sign in instead.");
      } else if (err instanceof ApiError && (err.kind === "network" || err.kind === "timeout")) {
        setError("Couldn’t reach the Ascend server. Check your connection and try again in a moment.");
      } else if (err instanceof ApiError && err.kind === "server") {
        setError("The server ran into a problem. Wait a moment and try again — your data is safe.");
      } else if (err instanceof ApiError && err.fields && err.fields.length > 0) {
        setError(err.fields.map((f) => f.message).join(" "));
      } else if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Couldn’t reach the Ascend server. Check your connection and try again in a moment.");
      }
    } finally {
      setBusy(false);
    }
  }

  const labelCls =
    "block font-display text-[12px] font-extrabold uppercase tracking-[0.09em] text-slate-500";
  const inputCls =
    "mt-2 h-[52px] w-full rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-4 text-[15px] font-semibold text-[#102243] shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] outline-none transition placeholder:font-medium placeholder:text-slate-400 focus:border-[#2456e6] focus:bg-white focus:ring-4 focus:ring-[#2456e6]/15 [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#f8fafc]";

  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <div className="flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 bg-gradient-to-b from-white via-[#f8fafc] to-[#f1f5fa] px-5 pb-10 pt-10 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-gradient-to-br from-[#2f6fed] to-[#7c4dff] shadow-[0_6px_16px_rgba(47,111,246,0.35)]"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="white" aria-hidden>
              <path d={LOGO_PATH} />
            </svg>
          </span>
          <p className="bg-gradient-to-r from-[#12275a] to-[#2456e6] bg-clip-text font-display text-[30px] font-extrabold leading-none tracking-[-0.02em] text-transparent">
            Ascend
          </p>
        </div>
        <p className="mt-3 font-serif text-[16px] italic leading-snug text-slate-500">
          “One punch. A thousand times.”
        </p>

        {/* Card */}
        <section
          aria-label={mode === "login" ? "Sign in" : "Create owner account"}
          className="mt-8 rounded-[22px] border-2 border-slate-200 bg-white p-5 shadow-[0_12px_32px_rgba(15,30,61,0.10)]"
        >
          <div
            className="grid grid-cols-2 gap-1 rounded-[15px] border-2 border-slate-200 bg-[#eef2f7] p-1"
            role="tablist"
            aria-label="Sign in or register"
          >
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
                className={`min-h-[46px] rounded-[11px] font-display text-[14.5px] font-extrabold transition ${
                  mode === m
                    ? "bg-gradient-to-r from-[#2f6fed] to-[#2456e6] text-white shadow-[0_4px_12px_rgba(36,86,230,0.35)]"
                    : "text-slate-600 active:bg-white"
                }`}
              >
                {m === "login" ? "Sign in" : "New account"}
              </button>
            ))}
          </div>

          <h1 className="mt-6 font-display text-[21px] font-extrabold leading-tight text-[#0b1b3a]">
            {mode === "login" ? "Welcome back" : mode === "reset" ? "Reset your password" : "Create account"}
          </h1>
          <p className="mt-1 text-[13.5px] font-medium leading-snug text-slate-500">
            {mode === "login"
              ? "Sign in to continue today's mission."
              : mode === "reset"
                ? "Enter your email, recovery code and a new password."
                : "Invite-only. Registration closes once all invited accounts exist."}
          </p>

          {notice ? (
            <p
              role="status"
              className="mt-4 rounded-[14px] border-2 border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] font-semibold leading-snug text-emerald-700"
            >
              {notice}
            </p>
          ) : null}

          <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
            {mode === "register" ? (
              <label className="block">
                <span className={labelCls}>Display name</span>
                <input
                  className={inputCls}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  autoComplete="name"
                  placeholder="Your name"
                />
              </label>
            ) : null}
            <label className="block">
              <span className={labelCls}>Email</span>
              <input
                className={inputCls}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
              />
            </label>
            {mode === "reset" ? (
              <label className="block">
                <span className={labelCls}>Recovery code</span>
                <input
                  className={inputCls}
                  value={recoveryCode}
                  onChange={(e) => setRecoveryCode(e.target.value)}
                  autoComplete="off"
                  placeholder="XXXX-XXXX"
                  inputMode="text"
                />
              </label>
            ) : null}
            <label className="block">
              <span className={labelCls}>{mode === "reset" ? "New password" : "Password"}</span>
              <span className="mt-2 flex items-stretch gap-2">
                <input
                  className="h-[52px] min-w-0 flex-1 rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-4 text-[15px] font-semibold text-[#102243] shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] outline-none transition placeholder:font-medium placeholder:text-slate-400 focus:border-[#2456e6] focus:bg-white focus:ring-4 focus:ring-[#2456e6]/15"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder="At least 10 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="flex min-h-[52px] shrink-0 items-center gap-1.5 rounded-[14px] border border-[#c7dbfc] bg-[#e8f0fe] px-4 font-display text-[12px] font-extrabold text-[#2456e6] transition active:scale-95"
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-6.5 0-10-8-10-8a20.62 20.62 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 8 10 8a20.5 20.5 0 0 1-2.16 3.19M14.12 14.12A3 3 0 1 1 9.88 9.88" />
                      <line x1="2" y1="2" x2="22" y2="22" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
            </label>
            {mode === "reset" ? (
              <label className="block">
                <span className={labelCls}>Confirm new password</span>
                <input
                  className={inputCls}
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Repeat the new password"
                />
              </label>
            ) : null}
            {mode === "login" ? (
              <div className="-mt-2 text-right">
                <button
                  type="button"
                  onClick={() => {
                    setMode("reset");
                    setError(null);
                    setNotice(null);
                  }}
                  className="font-display text-[13.5px] font-extrabold text-[#2456e6] underline underline-offset-4"
                >
                  Forgot password?
                </button>
              </div>
            ) : null}

            {error ? (
              <p
                role="alert"
                className="rounded-[14px] border-2 border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-semibold leading-snug text-red-700"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="mt-1 min-h-[54px] rounded-[15px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] font-display text-[16px] font-extrabold text-white shadow-[0_10px_22px_rgba(36,86,230,0.35)] transition active:scale-[0.99] disabled:opacity-60"
            >
              {busy
                ? "Please wait…"
                : mode === "reset"
                  ? "Reset password"
                  : mode === "register"
                    ? "Create account & sign in"
                    : "Sign in"}
            </button>
            {mode === "reset" ? (
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className="font-display text-[13.5px] font-extrabold text-slate-500 underline underline-offset-4"
              >
                Back to sign in
              </button>
            ) : null}
            {mode === "reset" ? (
              <p className="text-center text-[12px] font-medium leading-relaxed text-slate-400">
                Lost the recovery code too? On the server run{" "}
                <code className="font-mono text-[11.5px] text-slate-500">
                  python -m app.manage_owner --reset-password
                </code>
              </p>
            ) : null}
          </form>
        </section>

        <p className="mx-auto mt-6 max-w-[320px] text-center text-[12.5px] font-medium leading-relaxed text-slate-400">
          Ascend is a private app for invited users. Your missions, journal and reports stay
          in your private PostgreSQL database.
        </p>
      </div>
    </div>
  );
}
