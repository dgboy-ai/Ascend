"use client";

/*
 * Profile — wired to GET/PATCH /profile (backend is the source of truth).
 * Empty fields stay empty: nothing is invented.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import SubPage from "@/components/SubPage";
import { SkeletonFormFields } from "@/components/LoadingSkeleton";
import { ErrorStateSection, errorInfo, type ErrorInfo } from "@/components/ErrorState";
import { ApiError, getProfile, patchProfile, type ProfilePayload } from "@/lib/api";
import { clearUnsaved, readUnsaved, stashUnsaved } from "@/lib/unsaved";

const inputCls =
  "mt-2 h-[50px] w-full rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 text-[15px] font-semibold text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white";
const labelCls = "block font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400";

const AVATAR_GRADIENTS: Record<string, string> = {
  cyan: "from-[#2f6fed] to-[#7c4dff]",
  violet: "from-[#7c4dff] to-[#d946ef]",
  amber: "from-[#f59e0b] to-[#f97316]",
  rose: "from-[#e11d48] to-[#fb7185]",
  emerald: "from-[#059669] to-[#34d399]",
  slate: "from-[#334155] to-[#64748b]",
};

const EMPTY: ProfilePayload = {
  display_name: "", headline: "", program_name: "", institution: "", cgpa: null,
  graduation_year: null, semester: "", primary_language: "", career_targets: [],
  about: "", links: {}, avatar_color: "cyan",
};

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<ProfilePayload>(EMPTY);
  const [targetsText, setTargetsText] = useState("");
  const [loadError, setLoadError] = useState<ErrorInfo | null>(null);

  async function loadProfile() {
    try {
      const profile = await getProfile();
      const stash = readUnsaved<{ form: ProfilePayload; targetsText: string }>("profile-form");
      if (stash?.form) {
        setForm({ ...profile, ...stash.form });
        setTargetsText(stash.targetsText ?? (stash.form.career_targets || []).join(", "));
        setNotice("Restored your unsaved profile edits from before sign-in. Review, then Save.");
      } else {
        setForm(profile);
        setTargetsText((profile.career_targets || []).join(", "));
      }
      setLoadError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setLoadError(errorInfo(err, "Could not load profile."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  // Keep edits recoverable across a session-expiry redirect (this device only).
  useEffect(() => {
    if (!loading && !loadError) stashUnsaved("profile-form", { form, targetsText });
  }, [form, targetsText, loading, loadError]);

  const initials = (form.display_name || "?").trim().split(/\s+/).filter(Boolean)
    .slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";

  async function save() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await patchProfile({
        ...form,
        career_targets: targetsText.split(",").map((t) => t.trim()).filter(Boolean),
        graduation_year: form.graduation_year ? Number(form.graduation_year) : null,
      });
      setForm(saved);
      clearUnsaved("profile-form");
      setTargetsText((saved.career_targets || []).join(", "));
      setNotice("Profile saved.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError(err instanceof Error ? err.message : "Could not save profile.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <SubPage title="Profile" subtitle="Personal, academic and career details">
        <div className="mt-6">
          <SkeletonFormFields count={4} />
        </div>
      </SubPage>
    );
  }

  if (loadError) {
    return (
      <SubPage title="Profile" subtitle="Personal, academic and career details">
        <div className="mt-5">
          <ErrorStateSection
            info={loadError}
            title="Profile couldn’t load"
            body="Your profile couldn’t be loaded, so editing is paused — this prevents blank fields overwriting your real profile."
            onRetry={() => {
              setLoading(true);
              setLoadError(null);
              void loadProfile();
            }}
          />
        </div>
      </SubPage>
    );
  }

  const set = (patch: Partial<ProfilePayload>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <SubPage title="Profile" subtitle="Personal, academic and career details">
      {error ? (
        <p role="alert" className="mt-4 rounded-[14px] border-2 border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-semibold text-red-700">{error}</p>
      ) : null}
      {notice ? (
        <p role="status" className="mt-4 rounded-[14px] border-2 border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] font-semibold text-emerald-700">{notice}</p>
      ) : null}

      <section className="mt-5 overflow-hidden rounded-[22px] border-2 border-slate-200 bg-white shadow-[0_8px_22px_rgba(15,23,42,0.08)]">
        <div className={`bg-gradient-to-r ${AVATAR_GRADIENTS[form.avatar_color] ?? AVATAR_GRADIENTS.cyan} px-5 pb-5 pt-6`}>
          <span aria-hidden className="grid h-16 w-16 place-items-center rounded-full bg-white/20 font-display text-[22px] font-extrabold text-white ring-4 ring-white/40">
            {initials}
          </span>
          <p className="mt-3 font-display text-[20px] font-extrabold leading-tight text-white">{form.display_name || "Your name"}</p>
          {form.headline ? <p className="mt-0.5 text-[13px] font-medium text-white/85">{form.headline}</p> : null}
        </div>
        <div className="px-5 py-4">
          <p className={labelCls}>Avatar gradient</p>
          <div className="mt-2 flex gap-2">
            {Object.entries(AVATAR_GRADIENTS).map(([key, cls]) => (
              <button
                key={key}
                type="button"
                aria-label={`${key} avatar`}
                aria-pressed={form.avatar_color === key}
                onClick={() => set({ avatar_color: key })}
                className={`h-10 w-10 rounded-full bg-gradient-to-br ${cls} ${form.avatar_color === key ? "ring-4 ring-[#2456e6]/40" : "ring-2 ring-white"}`}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="mt-6 space-y-4">
        <label className="block">
          <span className={labelCls}>Display name</span>
          <input className={inputCls} value={form.display_name} onChange={(e) => set({ display_name: e.target.value })} placeholder="Divyansh Gupta" />
        </label>
        <label className="block">
          <span className={labelCls}>Headline</span>
          <input className={inputCls} value={form.headline} onChange={(e) => set({ headline: e.target.value })} placeholder="B.Tech CSE (AI & ML) · Aspiring AI engineer" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className={labelCls}>Program</span>
            <input className={inputCls} value={form.program_name} onChange={(e) => set({ program_name: e.target.value })} placeholder="B.Tech CSE (AI & ML)" />
          </label>
          <label className="block">
            <span className={labelCls}>Institution</span>
            <input className={inputCls} value={form.institution} onChange={(e) => set({ institution: e.target.value })} placeholder="ITM University Gwalior" />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <label className="block">
            <span className={labelCls}>CGPA</span>
            <input className={inputCls} value={form.cgpa ?? ""} onChange={(e) => set({ cgpa: e.target.value || null })} placeholder="8.41/10" inputMode="decimal" />
          </label>
          <label className="block">
            <span className={labelCls}>Graduation</span>
            <input className={inputCls} type="number" value={form.graduation_year ?? ""} onChange={(e) => set({ graduation_year: e.target.value ? Number(e.target.value) : null })} placeholder="2028" />
          </label>
          <label className="block">
            <span className={labelCls}>Semester</span>
            <input className={inputCls} value={form.semester} onChange={(e) => set({ semester: e.target.value })} placeholder="6th" />
          </label>
        </div>
        <label className="block">
          <span className={labelCls}>Primary language</span>
          <input className={inputCls} value={form.primary_language} onChange={(e) => set({ primary_language: e.target.value })} placeholder="Python" />
        </label>
        <label className="block">
          <span className={labelCls}>Career targets (comma separated)</span>
          <input className={inputCls} value={targetsText} onChange={(e) => setTargetsText(e.target.value)} placeholder="Infosys DSE, IBM, Amazon SDE, AI engineering roles" />
        </label>
        <label className="block">
          <span className={labelCls}>About</span>
          <textarea
            className="mt-2 min-h-[96px] w-full resize-y rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 py-3 text-[14.5px] font-medium leading-relaxed text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white"
            value={form.about}
            onChange={(e) => set({ about: e.target.value })}
            placeholder="A line or two about where you are and where you're heading."
          />
        </label>

        <h2 className="pt-2 font-display text-[16px] font-extrabold text-[#0b1b3a]">Portfolio links</h2>
        {(
          [
            ["github", "GitHub URL"],
            ["linkedin", "LinkedIn URL"],
            ["portfolio", "Portfolio URL"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block">
            <span className={labelCls}>{label}</span>
            <input
              className={inputCls}
              value={form.links?.[key] ?? ""}
              onChange={(e) => set({ links: { ...form.links, [key]: e.target.value } })}
              placeholder="https://…"
              inputMode="url"
            />
          </label>
        ))}
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={() => void save()}
        className="mt-7 min-h-[54px] w-full rounded-[15px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] font-display text-[15.5px] font-extrabold text-white shadow-[0_10px_22px_rgba(36,86,230,0.35)] active:scale-[0.99] disabled:opacity-60"
      >
        {busy ? "Saving…" : "Save profile"}
      </button>
    </SubPage>
  );
}
