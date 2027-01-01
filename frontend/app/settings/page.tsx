"use client";

/*
 * Settings — wired to the real backend APIs (docs/RULEBOOK.md PROT-*, NOTIF-*):
 * quiet hours + reminder toggles, Protected Time activate/renew/deactivate,
 * recovery-code generation, manual season completion, and the fresh-start
 * reset (delete all progress, return to onboarding — e.g. to begin on 23 Dec).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import SubPage from "@/components/SubPage";
import { SkeletonFormFields } from "@/components/LoadingSkeleton";
import { ErrorStateSection, errorInfo, type ErrorInfo } from "@/components/ErrorState";
import { clearUnsaved, readUnsaved, stashUnsaved } from "@/lib/unsaved";
import {
  ApiError,
  activateProtection,
  completeSeason,
  deactivateProtection,
  getBootstrap,
  getJournal,
  getMissionHistory,
  getNotifications,
  getProfile,
  getProtectionCurrent,
  getProtectionHistory,
  getReports,
  getUserSettings,
  getVapidPublicKey,
  issueRecoveryCode,
  logout,
  patchUserSettings,
  subscribePush,
  unsubscribePush,
  renewProtection,
  resetFresh,
  type ProtectionPayload,
  type UserSettingsPayload,
} from "@/lib/api";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(new ArrayBuffer(rawData.length));
  for (let i = 0; i < rawData.length; i += 1) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

const inputCls =
  "mt-2 h-[50px] w-full rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 text-[15px] font-semibold text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white";
const labelCls = "block font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400";
const cardCls = "rounded-[20px] border-2 border-slate-200 bg-white p-4 shadow-[0_4px_14px_rgba(15,23,42,0.05)]";
const primaryBtn =
  "min-h-[50px] w-full rounded-[14px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] px-4 font-display text-[14.5px] font-extrabold text-white shadow-[0_8px_20px_rgba(36,86,230,0.30)] active:scale-[0.99] disabled:opacity-60";
const ghostBtn =
  "min-h-[48px] rounded-[13px] border-2 border-slate-300 bg-white px-4 font-display text-[14px] font-extrabold text-slate-600 active:bg-slate-50 disabled:opacity-60";

const CATEGORIES = [
  { value: "holiday", label: "Holiday" },
  { value: "examination", label: "Examination" },
  { value: "assignment", label: "Assignment" },
  { value: "college", label: "College" },
] as const;

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [emailLoadFailed, setEmailLoadFailed] = useState(false);
  const [settings, setSettings] = useState<UserSettingsPayload | null>(null);
  const [current, setCurrent] = useState<ProtectionPayload | null>(null);
  const [history, setHistory] = useState<ProtectionPayload[]>([]);
  const [category, setCategory] = useState<string>("examination");
  const [detail, setDetail] = useState("");
  const [renewReason, setRenewReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [protectionError, setProtectionError] = useState<string | null>(null);
  const [protectionNotice, setProtectionNotice] = useState<string | null>(null);
  const protectionErrorRef = useRef<HTMLParagraphElement>(null);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [confirmComplete, setConfirmComplete] = useState(false);
  const [loadError, setLoadError] = useState<ErrorInfo | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [pushEnabled, setPushEnabled] = useState<boolean | null>(null);
  const [pushBusy, setPushBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = reg ? await reg.pushManager.getSubscription() : null;
        if (!cancelled) setPushEnabled(Boolean(sub));
      } catch {
        /* detection is best-effort; the button still works via subscribe */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function togglePushNotifications() {
    if (pushBusy) return;
    setPushBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        throw new Error("This browser does not support phone notifications. On Android use Chrome; on iPhone add Ascend to your Home Screen first.");
      }
      const reg = await navigator.serviceWorker.ready;
      if (pushEnabled) {
        const sub = await reg.pushManager.getSubscription();
        if (sub) await sub.unsubscribe();
        await unsubscribePush();
        setPushEnabled(false);
        setNotice("Phone notifications turned off on this device.");
        return;
      }
      const { public_key } = await getVapidPublicKey();
      if (!public_key) throw new Error("Phone notifications are not configured on the server yet.");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Notification permission was not granted.");
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(public_key),
      });
      const json = sub.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        throw new Error("Could not create a push subscription on this device.");
      }
      await subscribePush({ endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth });
      setPushEnabled(true);
      setNotice("Phone notifications on. Reminders will reach this device.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError(err instanceof Error ? err.message : "Could not change phone notifications.");
    } finally {
      setPushBusy(false);
    }
  }
  const [resetConfirm, setResetConfirm] = useState("");

  const load = useCallback(async () => {
    try {
      const [s, cur, hist] = await Promise.all([
        getUserSettings(),
        getProtectionCurrent(),
        getProtectionHistory(20),
      ]);
      setSettings(s);
      setCurrent(cur.current);
      setHistory(Array.isArray(hist.history) ? hist.history : []);
      setError(null);
      setLoadError(null);
      const stash = readUnsaved<{ category?: string; detail?: string; renewReason?: string }>("settings-protection");
      if (stash && (stash.detail || stash.renewReason)) {
        if (stash.category) setCategory(stash.category);
        if (typeof stash.detail === "string") setDetail(stash.detail);
        if (typeof stash.renewReason === "string") setRenewReason(stash.renewReason);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setLoadError(errorInfo(err, "Could not load settings."));
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void load();
    getBootstrap()
      .then((b) => setEmail(b.user.email))
      .catch(() => setEmailLoadFailed(true));
  }, [load]);

  // Device-local protection-form stash (survives session-expiry redirects);
  // cleared after a successful action in run().
  useEffect(() => {
    if (detail || renewReason) stashUnsaved("settings-protection", { category, detail, renewReason });
  }, [category, detail, renewReason]);

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
      clearUnsaved("settings-protection");
      setNotice(success);
      await load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function clearProtectionFeedback() {
    setProtectionError(null);
    setProtectionNotice(null);
  }

  async function runProtection(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    setProtectionError(null);
    setProtectionNotice(null);
    try {
      await action();
      clearUnsaved("settings-protection");
      setProtectionNotice(success);
      await load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else {
        setProtectionError(err instanceof Error ? err.message : "Something went wrong.");
        requestAnimationFrame(() =>
          protectionErrorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
        );
      }
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings(patch: Partial<UserSettingsPayload>) {
    if (!settings) return;
    const previous = settings;
    setSettings({ ...settings, ...patch });
    try {
      const saved = await patchUserSettings(patch);
      setSettings(saved);
      setNotice("Saved.");
    } catch (err) {
      setSettings(previous);
      setError(err instanceof Error ? err.message : "Could not save settings.");
    }
  }

  async function exportData() {
    setBusy(true);
    setError(null);
    try {
      const tasks = [
        ["account", () => getBootstrap()],
        ["profile", () => getProfile()],
        ["journal", () => getJournal({ limit: 500 })],
        ["history", () => getMissionHistory(200)],
        ["reports", () => getReports(200)],
        ["notifications", () => getNotifications(200)],
      ] as const;
      const results = await Promise.allSettled(tasks.map(([, runTask]) => runTask()));
      const value = <T,>(i: number): T | undefined =>
        results[i].status === "fulfilled" ? (results[i].value as T) : undefined;
      const failed = tasks
        .filter((_, i) => results[i].status === "rejected")
        .map(([name]) => name);
      if (failed.length === tasks.length) {
        throw results[0].status === "rejected" ? results[0].reason : new Error("Export failed.");
      }
      if (results.some((r) => r.status === "rejected" && r.reason instanceof ApiError && r.reason.status === 401)) {
        router.replace("/login");
        return;
      }
      const boot = value<Awaited<ReturnType<typeof getBootstrap>>>(0);
      const profile = value<Awaited<ReturnType<typeof getProfile>>>(1);
      const journal = value<Awaited<ReturnType<typeof getJournal>>>(2);
      const hist = value<Awaited<ReturnType<typeof getMissionHistory>>>(3);
      const reports = value<Awaited<ReturnType<typeof getReports>>>(4);
      const notes = value<Awaited<ReturnType<typeof getNotifications>>>(5);
      const payload: Record<string, unknown> = {
        exported_at: new Date().toISOString(),
        bootstrap: boot ?? null,
        profile: profile ?? null,
        journal: journal?.entries ?? [],
        history: hist?.missions ?? [],
        reports: reports?.reports ?? [],
        notifications: notes?.notifications ?? [],
      };
      if (failed.length > 0) payload.incomplete_sources = failed;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ascend-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice(
        failed.length > 0
          ? `Export downloaded, but incomplete — could not load: ${failed.join(", ")}.`
          : "Export downloaded."
      );
    } catch (err) {
      setError(errorInfo(err, "Export failed.").message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <SubPage title="Settings" subtitle="Routine, protection and account">
        <div className="mt-6">
          <SkeletonFormFields count={4} />
        </div>
      </SubPage>
    );
  }

  if (loadError) {
    return (
      <SubPage title="Settings" subtitle="Routine, protection and account">
        <div className="mt-5">
          <ErrorStateSection
            info={loadError}
            title="Settings couldn’t load"
            body="Settings, protection status and history couldn’t be loaded, so this page is paused rather than showing misleading defaults."
            onRetry={() => {
              setLoading(true);
              setLoadError(null);
              void load();
            }}
          />
        </div>
      </SubPage>
    );
  }

  return (
    <SubPage title="Settings" subtitle="Routine, protection and account">
      {error ? (
        <p role="alert" className="mt-4 rounded-[14px] border-2 border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-semibold text-red-700">{error}</p>
      ) : null}
      {notice ? (
        <p role="status" className="mt-4 rounded-[14px] border-2 border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] font-semibold text-emerald-700">{notice}</p>
      ) : null}

      <h2 className="mt-6 font-display text-[17px] font-extrabold text-[#0b1b3a]">Account</h2>
      <section className={`${cardCls} mt-3`}>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400">Owner email</p>
        <p className="mt-1 break-all font-display text-[15px] font-extrabold text-[#102243]">
          {email || (emailLoadFailed ? "Couldn’t load email" : "—")}
        </p>
        <button
          type="button"
          className="mt-3 min-h-[44px] rounded-[12px] border-2 border-slate-200 bg-white px-4 font-display text-[13.5px] font-extrabold text-slate-600 active:bg-slate-50"
          onClick={() => void logout().catch(() => undefined).finally(() => router.replace("/login"))}
        >
          Sign out
        </button>
      </section>

      <h2 className="mt-7 font-display text-[17px] font-extrabold text-[#0b1b3a]">Routine & reminders</h2>
      {settings ? (
        <section className={`${cardCls} mt-3 space-y-4`}>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={labelCls}>Quiet hours from</span>
              <input
                type="time"
                className={inputCls}
                value={settings.quiet_start}
                onChange={(e) => setSettings({ ...settings, quiet_start: e.target.value })}
                onBlur={(e) => void saveSettings({ quiet_start: e.target.value })}
              />
            </label>
            <label className="block">
              <span className={labelCls}>Quiet hours to</span>
              <input
                type="time"
                className={inputCls}
                value={settings.quiet_end}
                onChange={(e) => setSettings({ ...settings, quiet_end: e.target.value })}
                onBlur={(e) => void saveSettings({ quiet_end: e.target.value })}
              />
            </label>
          </div>
          <label className="block">
            <span className={labelCls}>Timezone</span>
            <select
              className={inputCls}
              value={settings.timezone_name}
              onChange={(e) => void saveSettings({ timezone_name: e.target.value })}
            >
              {["Asia/Kolkata", "Asia/Dubai", "UTC", "Europe/London", "America/New_York"].map((tz) => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
          </label>
          {(
            [
              ["notify_unstarted", "Start reminders", "09:00 if today hasn’t started, plus 17:00 if DSA is still pending."],
              ["notify_unfinished", "Evening reminders", "20:00 if the mission is still open, plus 21:45 streak-risk check."],
              ["notify_next_day", "Next-day reminder", "21:00 heads-up that tomorrow’s mission unlocks at midnight."],
            ] as const
          ).map(([key, label, hint]) => (
            <label key={key} className="flex items-center gap-3 rounded-[14px] border-2 border-slate-100 bg-slate-50/70 px-3.5 py-3">
              <input
                type="checkbox"
                checked={Boolean(settings[key])}
                onChange={(e) => void saveSettings({ [key]: e.target.checked } as Partial<UserSettingsPayload>)}
                className="h-5 w-5 accent-[#2456e6]"
              />
              <span>
                <span className="block font-display text-[14px] font-extrabold text-[#102243]">{label}</span>
                <span className="block text-[12px] font-medium text-slate-500">{hint}</span>
              </span>
            </label>
          ))}
          <div className="flex items-center gap-3 rounded-[14px] border-2 border-slate-100 bg-slate-50/70 px-3.5 py-3">
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[14px] font-extrabold text-[#102243]">🔔 Phone notifications</span>
              <span className="block text-[12px] font-medium text-slate-500">
                {pushEnabled === null
                  ? "Send reminders to this device's lock screen."
                  : pushEnabled
                    ? "On for this device. Tap to turn off."
                    : "Off. Tap to enable on this device."}
              </span>
            </span>
            <button
              type="button"
              disabled={pushBusy || pushEnabled === null}
              onClick={() => void togglePushNotifications()}
              className="min-h-[40px] shrink-0 rounded-[11px] bg-[#2456e6] px-3.5 font-display text-[12.5px] font-extrabold text-white disabled:opacity-50"
            >
              {pushBusy ? "Working…" : pushEnabled ? "Turn off" : "Enable"}
            </button>
          </div>
          <label className="block">
            <span className={labelCls}>🎆 2027 Resolution (shown on Today)</span>
            <textarea
              className="mt-2 min-h-[76px] w-full rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 py-3 text-[14px] font-semibold text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white"
              value={settings.resolution_text ?? ""}
              maxLength={500}
              placeholder="One honest line — e.g. Show up daily: DSA sprint first, then the day counts."
              onChange={(e) => setSettings({ ...settings, resolution_text: e.target.value })}
              onBlur={(e) => void saveSettings({ resolution_text: e.target.value })}
            />
          </label>
          <p className="text-[12px] font-medium leading-relaxed text-slate-400">
            Reminders respect quiet hours and protection. Phone push needs this device's permission above; in-app reminders always work.
          </p>
        </section>
      ) : null}

      <h2 className="mt-7 font-display text-[17px] font-extrabold text-[#0b1b3a]">Protected Time</h2>
      <section className={`${cardCls} mt-3`}>
        {current ? (
          <>
            <p className="font-display text-[15px] font-extrabold capitalize text-[#12805c]">
              Protected today · {current.reason_category}
            </p>
            <p className="mt-1 text-[12.5px] font-medium text-slate-500">
              Covers {(current.covered_dates ?? []).join(", ")} · expires {current.planned_expiry ? new Date(current.planned_expiry).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "—"}
            </p>
            {current.deactivated_by === "manual" ? (
              <p className="mt-1.5 text-[12.5px] font-semibold text-slate-500">
                Deactivated by you — today stays protected on record. Renew/activate again tomorrow.
              </p>
            ) : null}
            <label className="mt-4 block">
              <span className={labelCls}>Renewal reason (required, short)</span>
              <input className={inputCls} value={renewReason} onChange={(e) => { setRenewReason(e.target.value); clearProtectionFeedback(); }} placeholder="e.g. exams continue tomorrow" />
            </label>
            {protectionError ? (
              <p ref={protectionErrorRef} role="alert" className="mt-3 rounded-[12px] border-2 border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-semibold text-red-700">{protectionError}</p>
            ) : null}
            {protectionNotice ? (
              <p role="status" className="mt-3 rounded-[12px] border-2 border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] font-semibold text-emerald-700">{protectionNotice}</p>
            ) : null}
            <div className="mt-2.5 flex gap-2">
              <select className="h-[50px] rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3 font-semibold text-[#102243]" value={category} onChange={(e) => { setCategory(e.target.value); clearProtectionFeedback(); }} aria-label="Renewal category">
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              <button
                type="button"
                disabled={busy || !renewReason.trim() || current.deactivated_by === "manual"}
                className={`${primaryBtn} flex-1`}
                onClick={() => void runProtection(async () => { await renewProtection(category, renewReason.trim()); setRenewReason(""); }, "Protection renewed for the next day.")}
              >
                Renew
              </button>
            </div>
            <button
              type="button"
              disabled={busy || Boolean(current.deactivated_at)}
              className={`${ghostBtn} mt-2.5 w-full`}
              onClick={() => void runProtection(() => deactivateProtection(), "Protection deactivated. Today stays protected on record.")}
            >
              Deactivate now
            </button>
          </>
        ) : (
          <>
            <p className="text-[13.5px] font-medium leading-relaxed text-slate-500">
              Excuse one operational date (exams, holiday, assignment, college). The day pauses streaks and the season counter with no penalty.
            </p>
            <label className="mt-3 block">
              <span className={labelCls}>Reason</span>
              <select className={inputCls} value={category} onChange={(e) => { setCategory(e.target.value); clearProtectionFeedback(); }}>
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </label>
            <label className="mt-3 block">
              <span className={labelCls}>Detail (optional)</span>
              <input className={inputCls} value={detail} onChange={(e) => { setDetail(e.target.value); clearProtectionFeedback(); }} placeholder="e.g. Semester exams" />
            </label>
            {protectionError ? (
              <p ref={protectionErrorRef} role="alert" className="mt-3 rounded-[12px] border-2 border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-semibold text-red-700">{protectionError}</p>
            ) : null}
            {protectionNotice ? (
              <p role="status" className="mt-3 rounded-[12px] border-2 border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] font-semibold text-emerald-700">{protectionNotice}</p>
            ) : null}
            <button
              type="button"
              disabled={busy}
              className={`${primaryBtn} mt-3`}
              onClick={() => void runProtection(async () => { await activateProtection(category, detail.trim() || undefined); setDetail(""); }, "Today is protected.")}
            >
              Activate protection for today
            </button>
          </>
        )}
        {history.length > 0 ? (
          <ul className="mt-4 space-y-1.5 border-t-2 border-slate-100 pt-3">
            {history.slice(0, 6).map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-2 text-[12.5px]">
                <span className="font-bold capitalize text-slate-600">{h.reason_category} · {(h.covered_dates ?? []).join(", ")}</span>
                <span className="shrink-0 font-semibold text-slate-400">{h.deactivated_by ?? "active"}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <h2 className="mt-7 font-display text-[17px] font-extrabold text-[#0b1b3a]">Password recovery</h2>
      <section className={`${cardCls} mt-3`}>
        <p className="text-[13.5px] font-medium leading-relaxed text-slate-500">
          Generate a one-time recovery code now and save it somewhere safe. If you forget your password later, use it on the login page (Forgot password?) to set a new one.
        </p>
        {recoveryCode ? (
          <p className="mt-3 rounded-[14px] border-2 border-[#c7dbff] bg-[#eef3ff] px-4 py-3 text-center font-mono text-[20px] font-extrabold tracking-[0.12em] text-[#2456e6]">
            {recoveryCode}
          </p>
        ) : null}
        <button
          type="button"
          disabled={busy}
          className={`${primaryBtn} mt-3`}
          onClick={() => void run(async () => {
            const issued = await issueRecoveryCode();
            setRecoveryCode(issued.recovery_code);
          }, "Recovery code generated — save it now, it is shown only once.")}
        >
          Generate recovery code
        </button>
      </section>

      <h2 className="mt-7 font-display text-[17px] font-extrabold text-[#0b1b3a]">Season & data</h2>
      <section className={`${cardCls} mt-3 space-y-2.5`}>
        {confirmComplete ? (
          <div className="rounded-[14px] border-2 border-amber-200 bg-amber-50 px-3.5 py-3">
            <p className="text-[13px] font-semibold leading-relaxed text-amber-800">End the active season now? Today must be finished first. A summary is kept and the next season gets drafted for your review.</p>
            <div className="mt-2.5 flex gap-2">
              <button type="button" className="min-h-[44px] flex-1 rounded-[12px] bg-amber-500 px-3 font-display text-[13.5px] font-extrabold text-white" disabled={busy} onClick={() => void run(() => completeSeason(), "Season completed. See Today for your summary.")}>Yes, complete season</button>
              <button type="button" className={ghostBtn} onClick={() => setConfirmComplete(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <button type="button" className={ghostBtn} onClick={() => setConfirmComplete(true)}>Complete season now</button>
        )}
        <button type="button" disabled={busy} className={`${ghostBtn} w-full text-left`} onClick={() => void exportData()}>
          Export my data (JSON download)
        </button>
      </section>

      <h2 className="mt-7 font-display text-[17px] font-extrabold text-red-600">Danger zone</h2>
      <section className="mt-3 rounded-[20px] border-2 border-red-200 bg-red-50/60 p-4">
        <p className="text-[13.5px] font-semibold leading-relaxed text-red-800">
          Reset for a fresh start (e.g. beginning real progress on 23 Dec): deletes all missions, reports, journal, protection, notifications and season progress — your account, profile and preferences stay. Onboarding starts again at Welcome.
        </p>
        <label className="mt-3 block">
          <span className={labelCls}>Your password</span>
          <input type="password" className={inputCls} value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} autoComplete="current-password" />
        </label>
        <label className="mt-3 block">
          <span className={labelCls}>Type RESET to confirm</span>
          <input className={inputCls} value={resetConfirm} onChange={(e) => setResetConfirm(e.target.value)} placeholder="RESET" autoComplete="off" />
        </label>
        <button
          type="button"
          disabled={busy || !resetPassword || resetConfirm !== "RESET"}
          className="mt-3 min-h-[52px] w-full rounded-[14px] bg-red-600 px-4 font-display text-[15px] font-extrabold text-white shadow-[0_8px_20px_rgba(220,38,38,0.30)] disabled:opacity-50"
          onClick={() => void run(async () => {
            await resetFresh(resetPassword);
            await logout().catch(() => undefined);
            router.replace("/login");
          }, "Reset complete.")}
        >
          Reset everything & start fresh
        </button>
      </section>
    </SubPage>
  );
}
