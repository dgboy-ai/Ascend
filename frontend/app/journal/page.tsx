"use client";

/*
 * Page 4 — Journal. Standalone private diary wired to the backend
 * (/journal CRUD + /journal/draft autosave). No analysis or scoring.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import BottomNav from "@/components/BottomNav";
import SiteHeader from "@/components/SiteHeader";
import {
  ApiError,
  createJournal,
  deleteJournal,
  deleteJournalDraft,
  getJournal,
  getJournalDraft,
  patchJournal,
  putJournalDraft,
  type JournalEntryPayload,
} from "@/lib/api";

const inputCls =
  "mt-2 h-[50px] w-full rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 text-[15px] font-semibold text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white";
const labelCls = "block font-display text-[11px] font-extrabold uppercase tracking-[0.09em] text-slate-400";

type DraftContent = { id?: string | null; title?: string; body?: string; tags?: string[]; entryDate?: string };

export default function JournalPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntryPayload[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [entryDate, setEntryDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [tagsText, setTagsText] = useState("");
  const [bookmarked, setBookmarked] = useState(false);
  const [draftNote, setDraftNote] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const saveTimer = useRef<number | null>(null);

  const load = useCallback(async () => {
    try {
      const { entries: rows } = await getJournal({
        search: search || undefined,
        bookmarked: bookmarkedOnly || undefined,
        limit: 200,
      });
      setEntries(rows);
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError(err instanceof Error ? err.message : "Could not load journal.");
    } finally {
      setLoading(false);
    }
  }, [router, search, bookmarkedOnly]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), search ? 350 : 0);
    return () => window.clearTimeout(t);
  }, [load, search]);

  // Restore an autosaved draft (if any) on first load.
  useEffect(() => {
    (async () => {
      try {
        const draft = await getJournalDraft();
        const c = draft.content as DraftContent;
        if (c && (c.title || c.body)) {
          setEditingId(c.id ?? null);
          setTitle(c.title ?? "");
          setBody(c.body ?? "");
          setEntryDate(c.entryDate ?? new Date().toISOString().slice(0, 10));
          setTagsText((c.tags ?? []).join(", "));
          setEditorOpen(true);
          setDraftNote("Draft restored — it was autosaved before you left.");
        }
      } catch {
        /* no draft yet */
      }
    })();
  }, []);

  function queueDraftSave(next: DraftContent) {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void putJournalDraft(next as unknown as Record<string, unknown>)
        .then(() => setDraftNote("Draft autosaved."))
        .catch(() => undefined);
    }, 900);
  }

  function openNew() {
    setEditingId(null);
    setTitle("");
    setBody("");
    setEntryDate(new Date().toISOString().slice(0, 10));
    setTagsText("");
    setBookmarked(false);
    setDraftNote(null);
    setEditorOpen(true);
  }

  function openEdit(entry: JournalEntryPayload) {
    setEditingId(entry.id);
    setTitle(entry.title);
    setBody(entry.body);
    setEntryDate(entry.entry_date);
    setTagsText((entry.tags || []).join(", "));
    setBookmarked(entry.bookmarked);
    setDraftNote(null);
    setEditorOpen(true);
  }

  async function saveEntry() {
    setError(null);
    const payload = {
      title: title.trim(),
      body: body.trim(),
      entry_date: entryDate,
      tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      bookmarked,
    };
    try {
      if (editingId) await patchJournal(editingId, payload);
      else await createJournal(payload);
      await deleteJournalDraft().catch(() => undefined);
      setEditorOpen(false);
      setEditingId(null);
      await load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError(err instanceof Error ? err.message : "Could not save entry.");
    }
  }

  async function toggleBookmark(entry: JournalEntryPayload) {
    try {
      const updated = await patchJournal(entry.id, { bookmarked: !entry.bookmarked });
      setEntries((rows) => rows.map((r) => (r.id === entry.id ? updated : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update bookmark.");
    }
  }

  async function removeEntry(id: string) {
    try {
      await deleteJournal(id);
      setConfirmDeleteId(null);
      if (editingId === id) setEditorOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete entry.");
    }
  }

  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <div className="relative flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 bg-gradient-to-b from-white via-[#f8fafc] to-[#f1f5fa] shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        <SiteHeader />
        <main className="flex-1 px-5 pb-32">
          <div className="mt-5 flex items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-[24px] font-extrabold tracking-[-0.01em] text-[#0b1b3a]">Journal</h1>
              <p className="mt-0.5 text-[12.5px] font-medium text-slate-500">Private diary — yours alone, saved on the server.</p>
            </div>
            <button
              type="button"
              onClick={openNew}
              className="min-h-[46px] shrink-0 rounded-[13px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] px-4 font-display text-[13.5px] font-extrabold text-white shadow-[0_8px_18px_rgba(36,86,230,0.30)] active:scale-[0.98]"
            >
              + New entry
            </button>
          </div>

          {error ? (
            <p role="alert" className="mt-4 rounded-[14px] border-2 border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-semibold text-red-700">{error}</p>
          ) : null}

          <div className="mt-4 flex gap-2">
            <input
              className="h-[48px] min-w-0 flex-1 rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 text-[14.5px] font-semibold text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search entries…"
              aria-label="Search journal"
            />
            <button
              type="button"
              aria-pressed={bookmarkedOnly}
              onClick={() => setBookmarkedOnly((v) => !v)}
              className={`min-h-[48px] shrink-0 rounded-[14px] border-2 px-3.5 font-display text-[13px] font-extrabold ${
                bookmarkedOnly ? "border-[#f5d9a8] bg-[#fff6e8] text-[#b45309]" : "border-slate-300 bg-white text-slate-500"
              }`}
            >
              ★ Bookmarked
            </button>
          </div>

          {draftNote && editorOpen ? (
            <p className="mt-3 text-[12.5px] font-semibold text-[#12805c]">{draftNote}</p>
          ) : null}

          {editorOpen ? (
            <section aria-label="Edit entry" className="mt-5 rounded-[20px] border-2 border-slate-200 bg-white p-4 shadow-[0_8px_22px_rgba(15,23,42,0.08)]">
              <label className="block">
                <span className={labelCls}>Title</span>
                <input
                  className={inputCls}
                  value={title}
                  onChange={(e) => { setTitle(e.target.value); queueDraftSave({ id: editingId, title: e.target.value, body, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean), entryDate }); }}
                  placeholder="Today, honestly…"
                />
              </label>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block">
                  <span className={labelCls}>Date</span>
                  <input type="date" className={inputCls} value={entryDate} onChange={(e) => setEntryDate(e.target.value)} />
                </label>
                <label className="block">
                  <span className={labelCls}>Tags (comma separated)</span>
                  <input className={inputCls} value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="work, reflections" />
                </label>
              </div>
              <label className="mt-3 block">
                <span className={labelCls}>Entry</span>
                <textarea
                  className="mt-2 min-h-[170px] w-full resize-y rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 py-3 text-[15px] font-medium leading-relaxed text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white"
                  value={body}
                  onChange={(e) => { setBody(e.target.value); queueDraftSave({ id: editingId, title, body: e.target.value, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean), entryDate }); }}
                  placeholder="Write freely. This is only for you."
                />
              </label>
              <label className="mt-3 flex items-center gap-2.5 text-[13.5px] font-bold text-slate-600">
                <input type="checkbox" checked={bookmarked} onChange={(e) => setBookmarked(e.target.checked)} className="h-5 w-5 accent-[#2456e6]" />
                Bookmark this entry
              </label>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => void saveEntry()}
                  className="min-h-[50px] flex-1 rounded-[14px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] font-display text-[14.5px] font-extrabold text-white shadow-[0_8px_20px_rgba(36,86,230,0.30)] active:scale-[0.99]"
                >
                  {editingId ? "Save changes" : "Save entry"}
                </button>
                <button type="button" onClick={() => setEditorOpen(false)} className="min-h-[50px] rounded-[14px] border-2 border-slate-300 bg-white px-4 font-display text-[14px] font-extrabold text-slate-600">
                  Close
                </button>
              </div>
              <p className="mt-2.5 text-[11.5px] font-medium text-slate-400">Unsaved text autosaves as a draft on this server and restores next visit.</p>
            </section>
          ) : null}

          <div className="mt-5 space-y-3">
            {loading ? (
              <p className="py-8 text-center font-display text-[13px] font-extrabold uppercase tracking-[0.08em] text-slate-400">Loading…</p>
            ) : entries.length === 0 ? (
              <div className="rounded-[20px] border-2 border-dashed border-slate-300 bg-white/70 px-5 py-10 text-center">
                <p className="font-display text-[16px] font-extrabold text-[#102243]">No entries yet</p>
                <p className="mt-1 text-[13px] font-medium text-slate-500">Your first honest page is one tap away.</p>
              </div>
            ) : (
              entries.map((entry) => (
                <article key={entry.id} className="cv-auto rounded-[18px] border-2 border-slate-200 bg-white px-4 py-3.5 shadow-[0_4px_14px_rgba(15,23,42,0.05)]">
                  <div className="flex items-start gap-2">
                    <button type="button" onClick={() => openEdit(entry)} className="min-w-0 flex-1 text-left">
                      <span className="block text-[11px] font-extrabold uppercase tracking-[0.08em] text-slate-400">
                        {new Date(`${entry.entry_date}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}
                      </span>
                      <span className="mt-0.5 block font-display text-[16px] font-extrabold leading-snug text-[#102243]">{entry.title || "Untitled"}</span>
                      {entry.body ? <span className="mt-1 line-clamp-3 block break-words text-[13.5px] font-medium leading-relaxed text-slate-500">{entry.body}</span> : null}
                    </button>
                    <button
                      type="button"
                      aria-label={entry.bookmarked ? "Remove bookmark" : "Bookmark"}
                      aria-pressed={entry.bookmarked}
                      onClick={() => void toggleBookmark(entry)}
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 text-[16px] ${entry.bookmarked ? "border-[#f5d9a8] bg-[#fff6e8] text-[#d97706]" : "border-slate-200 bg-white text-slate-300"}`}
                    >
                      ★
                    </button>
                  </div>
                  {(entry.tags || []).length > 0 ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {(entry.tags || []).map((tag) => (
                        <span key={tag} className="rounded-full bg-[#eef2f7] px-2 py-0.5 text-[11px] font-bold text-slate-600">#{tag}</span>
                      ))}
                    </div>
                  ) : null}
                  <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5">
                    <button type="button" onClick={() => openEdit(entry)} className="font-display text-[12.5px] font-extrabold text-[#2456e6]">Edit</button>
                    {confirmDeleteId === entry.id ? (
                      <>
                        <span className="text-[12.5px] font-semibold text-red-600">Delete forever?</span>
                        <button type="button" onClick={() => void removeEntry(entry.id)} className="font-display text-[12.5px] font-extrabold text-red-600 underline underline-offset-2">Yes, delete</button>
                        <button type="button" onClick={() => setConfirmDeleteId(null)} className="font-display text-[12.5px] font-extrabold text-slate-500">Keep</button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setConfirmDeleteId(entry.id)} className="ml-auto font-display text-[12.5px] font-extrabold text-slate-400">Delete</button>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </main>
        <BottomNav active="Journal" />
      </div>
    </div>
  );
}
