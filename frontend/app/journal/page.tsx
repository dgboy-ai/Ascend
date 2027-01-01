"use client";

/*
 * Page 4 — Journal. Standalone private diary wired to the backend
 * (/journal CRUD + /journal/draft autosave). No analysis or scoring.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import BottomNav from "@/components/BottomNav";
import SiteHeader from "@/components/SiteHeader";
import { SkeletonRows } from "@/components/LoadingSkeleton";
import { ErrorStateSection, errorInfo, type ErrorInfo } from "@/components/ErrorState";
import { clearUnsaved, readUnsaved, stashUnsaved } from "@/lib/unsaved";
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

// Minimal Web Speech API surface (not in TS DOM lib by default).
type SpeechResultLike = { isFinal: boolean; 0: { transcript: string } };
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<SpeechResultLike> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type SpeechCtor = new () => SpeechRecognitionLike;

function speechCtor(): SpeechCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const MicIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden
  >
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" x2="12" y1="19" y2="22" />
  </svg>
);

const UndoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
    <path d="M3 7v6h6" />
    <path d="M21 17a9 9 0 0 0-15-6.7L3 13" />
  </svg>
);
const RedoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
    <path d="M21 7v6h-6" />
    <path d="M3 17a9 9 0 0 1 15-6.7L21 13" />
  </svg>
);

function friendlyEntryDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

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
  const [draftFailed, setDraftFailed] = useState(false);
  const [loadError, setLoadError] = useState<ErrorInfo | null>(null);
  const [savingEntry, setSavingEntry] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  // Voice dictation (Web Speech API, on-device browser engine — no server model).
  const [listening, setListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState<"en-IN" | "hi-IN">("en-IN");
  const [voiceInterim, setVoiceInterim] = useState("");
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceBaseRef = useRef("");
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  // Body undo/redo history (typing bursts grouped; dictation segments undoable).
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const prevBodyRef = useRef("");
  const lastHistoryPushRef = useRef(0);
  const applyingHistoryRef = useRef(false);
  const voiceSupported =
    typeof window !== "undefined" &&
    Boolean((window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition);
  const showSearch = search.length > 0 || bookmarkedOnly;
  const saveTimer = useRef<number | null>(null);
  const loadSeqRef = useRef(0);
  const lastDraftRef = useRef<DraftContent | null>(null);

  const load = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    try {
      const { entries: rows } = await getJournal({
        search: search || undefined,
        bookmarked: bookmarkedOnly || undefined,
        limit: 200,
      });
      if (seq !== loadSeqRef.current) return; // superseded by a newer search
      setEntries(Array.isArray(rows) ? rows : []);
      setError(null);
      setLoadError(null);
    } catch (err) {
      if (seq !== loadSeqRef.current) return;
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else {
        const info = errorInfo(err, "Could not load journal.");
        setError(info.message);
        setLoadError(info);
      }
    } finally {
      if (seq === loadSeqRef.current) setLoading(false);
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
          resetHistory();
          setBody(c.body ?? "");
          setEntryDate(c.entryDate ?? new Date().toISOString().slice(0, 10));
          setTagsText((c.tags ?? []).join(", "));
          setEditorOpen(true);
          setDraftNote("Draft restored — it was autosaved before you left.");
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          /* no server draft yet — fall through to the device-local stash */
        } else {
          setDraftNote("A saved draft couldn’t be restored from the server right now.");
        }
        const local = readUnsaved<DraftContent & { bookmarked?: boolean }>("journal-editor");
        if (local && (local.title || local.body)) {
          setEditingId(local.id ?? null);
          setTitle(local.title ?? "");
          resetHistory();
          setBody(local.body ?? "");
          setEntryDate(local.entryDate ?? new Date().toISOString().slice(0, 10));
          setTagsText(Array.isArray(local.tags) ? local.tags.join(", ") : "");
          setBookmarked(Boolean(local.bookmarked));
          setEditorOpen(true);
          setDraftNote("Restored your unsaved entry from this device.");
        }
      }
    })();
  }, []);

  async function saveDraftNow(next: DraftContent) {
    lastDraftRef.current = next;
    setDraftNote("Saving draft…");
    try {
      await putJournalDraft(next as unknown as Record<string, unknown>);
      setDraftFailed(false);
      setDraftNote("Draft autosaved.");
    } catch {
      setDraftFailed(true);
      setDraftNote("Draft couldn’t save — check your connection. Your text is also kept on this device.");
    }
  }

  function queueDraftSave(next: DraftContent) {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void saveDraftNow(next);
    }, 900);
  }

  // Device-local editor stash: survives session-expiry redirects and draft
  // restore failures. Cleared after a successful entry save.
  useEffect(() => {
    if (!editorOpen) return;
    stashUnsaved("journal-editor", {
      id: editingId,
      title,
      body,
      tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean),
      entryDate,
      bookmarked,
    });
  }, [editorOpen, editingId, title, body, tagsText, entryDate, bookmarked]);

  // Record the pre-burst body for undo: first change after an 800ms pause
  // pushes the previous text; rapid typing/dictation chunks group into it.
  useEffect(() => {
    const prev = prevBodyRef.current;
    if (applyingHistoryRef.current) {
      applyingHistoryRef.current = false;
      prevBodyRef.current = body;
      return;
    }
    if (prev !== body) {
      const now = Date.now();
      if (now - lastHistoryPushRef.current > 800) {
        setUndoStack((s) => [...s.slice(-49), prev]);
        setRedoStack([]);
        lastHistoryPushRef.current = now;
      }
      prevBodyRef.current = body;
    }
  }, [body]);

  function resetHistory() {
    applyingHistoryRef.current = true;
    lastHistoryPushRef.current = 0;
    setUndoStack([]);
    setRedoStack([]);
  }

  function undoBody() {
    if (!undoStack.length) return;
    stopListening();
    const prev = undoStack[undoStack.length - 1];
    setUndoStack(undoStack.slice(0, -1));
    setRedoStack([...redoStack.slice(-49), body]);
    applyingHistoryRef.current = true;
    lastHistoryPushRef.current = Date.now();
    setBody(prev);
    queueDraftSave({ id: editingId, title, body: prev, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean), entryDate });
    requestAnimationFrame(() => bodyRef.current?.focus());
  }

  function redoBody() {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack(redoStack.slice(0, -1));
    setUndoStack([...undoStack.slice(-49), body]);
    applyingHistoryRef.current = true;
    lastHistoryPushRef.current = Date.now();
    setBody(next);
    queueDraftSave({ id: editingId, title, body: next, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean), entryDate });
    requestAnimationFrame(() => bodyRef.current?.focus());
  }

  function openNew() {
    setEditingId(null);
    setTitle("");
    resetHistory();
    setBody("");
    setEntryDate(new Date().toISOString().slice(0, 10));
    setTagsText("");
    setBookmarked(false);
    setDraftNote(null);
    setEditorOpen(true);
  }

  function openResolution() {
    setEditingId(null);
    setTitle("2027 Resolution — Jan 1");
    resetHistory();
    setBody(
      [
        "My 2027 resolution:",
        "",
        "1. What I will do daily (minimum viable day):",
        "",
        "2. Why it matters to me:",
        "",
        "3. Biggest obstacle + my plan for it:",
        "",
        "4. Bad-day rule (what still counts as showing up): 25m DSA sprint + 10m English speaking.",
        "",
        "5. Dec 2027 — what honest success looks like (numbers):",
        "",
      ].join("\n")
    );
    setEntryDate(new Date().toISOString().slice(0, 10));
    setTagsText("resolution, 2027");
    setBookmarked(false);
    setDraftNote(null);
    setEditorOpen(true);
  }

  function openEdit(entry: JournalEntryPayload) {
    setEditingId(entry.id);
    setTitle(entry.title);
    resetHistory();
    setBody(entry.body);
    setEntryDate(entry.entry_date);
    setTagsText((entry.tags || []).join(", "));
    setBookmarked(entry.bookmarked);
    setDraftNote(null);
    setEditorOpen(true);
  }

  async function saveEntry() {
    if (savingEntry) return;
    setSavingEntry(true);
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
      clearUnsaved("journal-editor");
      setEditorOpen(false);
      setEditingId(null);
      await load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace("/login");
      else setError(errorInfo(err, "Could not save entry.").message);
    } finally {
      setSavingEntry(false);
    }
  }

  async function toggleBookmark(entry: JournalEntryPayload) {
    if (busyId) return;
    setBusyId(entry.id);
    try {
      const updated = await patchJournal(entry.id, { bookmarked: !entry.bookmarked });
      setEntries((rows) => rows.map((r) => (r.id === entry.id ? updated : r)));
      setError(null);
    } catch (err) {
      setError(errorInfo(err, "Could not update bookmark.").message);
    } finally {
      setBusyId(null);
    }
  }

  function stopListening() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
    setVoiceInterim("");
  }

  function toggleListen() {
    if (listening) {
      stopListening();
      return;
    }
    const Ctor = speechCtor();
    if (!Ctor) {
      setVoiceNote("Voice dictation isn’t supported in this browser. Chrome on Android supports it — or type instead.");
      return;
    }
    voiceBaseRef.current = body;
    setVoiceInterim("");
    setVoiceNote(null);
    const rec = new Ctor();
    rec.lang = voiceLang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      let interim = "";
      let finalText = "";
      for (let i = 0; i < e.results.length; i += 1) {
        const r = e.results[i];
        const t = r[0]?.transcript ?? "";
        if (r.isFinal) finalText += t;
        else interim += t;
      }
      setVoiceInterim(interim);
      if (finalText) {
        const base = voiceBaseRef.current;
        const next = base ? `${base}${base.endsWith("\n") || base.endsWith(" ") ? "" : " "}${finalText.trim()}` : finalText.trim();
        voiceBaseRef.current = next;
        setBody(next);
        queueDraftSave({ id: editingId, title, body: next, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean), entryDate });
      }
    };
    rec.onerror = (e) => {
      setListening(false);
      setVoiceInterim("");
      const kind = e.error ?? "";
      setVoiceNote(
        kind === "not-allowed" || kind === "service-not-allowed"
          ? "Microphone permission denied. Allow mic access for this site, then try again."
          : kind === "network"
            ? "Voice needs an internet connection in this browser. Check your connection and retry."
            : kind === "no-speech"
              ? "No speech heard. Tap the mic and speak."
              : "Voice stopped unexpectedly. Tap the mic to try again."
      );
    };
    rec.onend = () => {
      recognitionRef.current = null;
      setListening(false);
      setVoiceInterim("");
    };
    recognitionRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      recognitionRef.current = null;
      setVoiceNote("Couldn’t start the microphone. Try again.");
    }
  }

  function wrapSelection(before: string, after: string) {
    const el = bodyRef.current;
    if (!el) return;
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    const selected = body.slice(start, end) || "text";
    const next = `${body.slice(0, start)}${before}${selected}${after}${body.slice(end)}`;
    setBody(next);
    queueDraftSave({ id: editingId, title, body: next, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean), entryDate });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function insertChecklist() {
    const el = bodyRef.current;
    const pos = el?.selectionStart ?? body.length;
    const insert = "- [ ] ";
    const next = `${body.slice(0, pos)}${insert}${body.slice(pos)}`;
    setBody(next);
    queueDraftSave({ id: editingId, title, body: next, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean), entryDate });
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(pos + insert.length, pos + insert.length);
    });
  }

  async function removeEntry(id: string) {
    if (busyId) return;
    setBusyId(id);
    try {
      await deleteJournal(id);
      setConfirmDeleteId(null);
      if (editingId === id) setEditorOpen(false);
      await load();
    } catch (err) {
      setError(errorInfo(err, "Could not delete entry.").message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex min-h-dvh justify-center bg-gradient-to-b from-[#e6eef8] via-[#eef2f7] to-[#dde7f3]">
      <div className="ascend-bg-pattern relative flex min-h-dvh w-full max-w-[430px] flex-col border-x-2 border-slate-300 shadow-[0_0_40px_rgba(15,30,61,0.10)]">
        <SiteHeader />
        <main className="flex-1 px-5 pb-32">
          <div className="mt-5">
            <h1 className="font-display text-[24px] font-extrabold tracking-[-0.01em] text-[#0b1b3a]">Journal</h1>
            <p className="mt-0.5 text-[12.5px] font-medium text-slate-500">Your private space to write, reflect and preserve your journey.</p>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-1.5" role="group" aria-label="Journal actions">
            <button
              type="button"
              onClick={openNew}
              className="flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-[14px] border-2 border-slate-200 bg-white px-1 text-center font-display text-[10px] font-extrabold leading-tight text-[#102243] shadow-[0_2px_8px_rgba(15,23,42,0.05)] transition active:scale-[0.98]"
            >
              <span aria-hidden className="text-[16px] leading-none text-[#2456e6]">✎</span>
              New Entry
            </button>
            <button
              type="button"
              onClick={openResolution}
              className="flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-[14px] border-2 border-[#e8cf8f] bg-[#fff8ea] px-1 text-center font-display text-[10px] font-extrabold leading-tight text-[#7a5a12] shadow-[0_2px_8px_rgba(15,23,42,0.05)] transition active:scale-[0.98]"
            >
              <span aria-hidden className="text-[16px] leading-none">🎆</span>
              2027 Goal
            </button>
            <button
              type="button"
              onClick={() => { setSearch(""); setBookmarkedOnly(false); openNew(); }}
              className="flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-[14px] border-2 border-slate-200 bg-white px-1 text-center font-display text-[10px] font-extrabold leading-tight text-[#102243] shadow-[0_2px_8px_rgba(15,23,42,0.05)] transition active:scale-[0.98]"
            >
              <span aria-hidden className="text-[16px] leading-none text-[#2456e6]">▦</span>
              Calendar
            </button>
            <button
              type="button"
              aria-pressed={showSearch}
              onClick={() => { if (showSearch) { setSearch(""); setBookmarkedOnly(false); } }}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-[14px] border-2 px-1 text-center font-display text-[10px] font-extrabold leading-tight shadow-[0_2px_8px_rgba(15,23,42,0.05)] transition active:scale-[0.98] ${showSearch ? "border-[#c7dbfc] bg-[#e8f0fe] text-[#2456e6]" : "border-slate-200 bg-white text-[#102243]"}`}
            >
              <span aria-hidden className="text-[16px] leading-none text-[#2456e6]">⌕</span>
              Search
            </button>
            <button
              type="button"
              aria-pressed={bookmarkedOnly}
              onClick={() => setBookmarkedOnly((v) => !v)}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-[14px] border-2 px-1 text-center font-display text-[10px] font-extrabold leading-tight shadow-[0_2px_8px_rgba(15,23,42,0.05)] transition active:scale-[0.98] ${bookmarkedOnly ? "border-[#f5d9a8] bg-[#fff6e8] text-[#b45309]" : "border-slate-200 bg-white text-[#102243]"}`}
            >
              <span aria-hidden className="text-[16px] leading-none text-[#d97706]">★</span>
              Saved
            </button>
          </div>

          {error ? (
            <p role="alert" className="mt-4 rounded-[14px] border-2 border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-semibold text-red-700">{error}</p>
          ) : null}

          {showSearch ? (
            <input
              className="mt-3 h-[48px] w-full rounded-[14px] border-2 border-slate-300 bg-[#f8fafc] px-3.5 text-[14.5px] font-semibold text-[#102243] outline-none focus:border-[#2456e6] focus:bg-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search entries…"
              aria-label="Search journal"
              autoFocus
            />
          ) : null}

          {draftNote && editorOpen ? (
            <p className={`mt-3 text-[12.5px] font-semibold ${draftFailed ? "text-red-600" : "text-[#12805c]"}`}>
              {draftNote}
              {draftFailed && lastDraftRef.current ? (
                <button
                  type="button"
                  onClick={() => { if (lastDraftRef.current) void saveDraftNow(lastDraftRef.current); }}
                  className="ml-2 font-display font-extrabold text-[#2456e6] underline underline-offset-2"
                >
                  Retry save
                </button>
              ) : null}
            </p>
          ) : null}

          {editorOpen ? (
            <section aria-label="Edit entry" className="mt-5 overflow-hidden rounded-[20px] border-2 border-slate-200 bg-gradient-to-b from-[#fffdf8] to-white shadow-[0_8px_22px_rgba(15,23,42,0.08)]">
              <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
                <button
                  type="button"
                  aria-label="Close editor"
                  onClick={() => { stopListening(); setEditorOpen(false); }}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[18px] font-extrabold text-[#102243] active:bg-slate-100"
                >
                  ←
                </button>
                <p className="min-w-0 flex-1 truncate font-display text-[15px] font-extrabold text-[#102243]">
                  {editingId ? "Edit Entry" : "New Entry"}
                </p>
                <button
                  type="button"
                  disabled={savingEntry}
                  onClick={() => void saveEntry()}
                  className="min-h-[40px] shrink-0 rounded-[11px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] px-4 font-display text-[13px] font-extrabold text-white shadow-[0_6px_16px_rgba(36,86,230,0.30)] active:scale-[0.98] disabled:opacity-60"
                >
                  {savingEntry ? "Saving…" : "Save"}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 px-4 pt-3">
                <span className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 text-[12px] font-bold text-slate-600">
                  {friendlyEntryDate(entryDate)}
                </span>
                <span className="inline-flex h-9 shrink-0 items-center rounded-full border border-slate-200 bg-white px-3">
                  <input
                    type="date"
                    aria-label="Entry date"
                    className="bg-transparent text-[12px] font-bold text-slate-600 outline-none"
                    value={entryDate}
                    onChange={(e) => { setEntryDate(e.target.value); queueDraftSave({ id: editingId, title, body, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean), entryDate: e.target.value }); }}
                  />
                </span>
              </div>
              <div className="px-4 pt-3">
                <input
                  aria-label="Entry title"
                  className="w-full border-b border-slate-200 bg-transparent pb-2 font-serif text-[22px] font-bold leading-snug text-[#102243] outline-none placeholder:text-slate-300"
                  value={title}
                  onChange={(e) => { setTitle(e.target.value); queueDraftSave({ id: editingId, title: e.target.value, body, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean), entryDate }); }}
                  placeholder="A title for today…"
                />
              </div>
              <label className="mt-3 block px-4">
                <span className={labelCls}>Entry</span>
                <textarea
                  ref={bodyRef}
                  className="mt-2 min-h-[190px] w-full resize-y rounded-[14px] border-2 border-slate-200 bg-white px-4 py-3.5 font-serif text-[16px] leading-relaxed text-[#27334d] outline-none placeholder:text-slate-300 focus:border-[#2456e6] focus:bg-white focus:ring-4 focus:ring-[#2456e6]/10"
                  value={body}
                  onChange={(e) => { setBody(e.target.value); queueDraftSave({ id: editingId, title, body: e.target.value, tags: tagsText.split(",").map((t) => t.trim()).filter(Boolean), entryDate }); }}
                  placeholder="Write freely, or tap the mic and speak. This is only for you."
                />
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-1 px-4">
                <button type="button" aria-label="Undo" disabled={!undoStack.length} onClick={undoBody} className="grid h-9 w-8 shrink-0 place-items-center rounded-[10px] border border-slate-200 bg-white text-[#102243] active:bg-slate-100 disabled:opacity-35"> <UndoIcon /></button>
                <button type="button" aria-label="Redo" disabled={!redoStack.length} onClick={redoBody} className="grid h-9 w-8 shrink-0 place-items-center rounded-[10px] border border-slate-200 bg-white text-[#102243] active:bg-slate-100 disabled:opacity-35"> <RedoIcon /></button>
                <button type="button" aria-label="Bold selection" onClick={() => wrapSelection("**", "**")} className="grid h-9 w-8 shrink-0 place-items-center rounded-[10px] border border-slate-200 bg-white font-display text-[14px] font-extrabold text-[#102243] active:bg-slate-100">B</button>
                <button type="button" aria-label="Italic selection" onClick={() => wrapSelection("*", "*")} className="grid h-9 w-8 shrink-0 place-items-center rounded-[10px] border border-slate-200 bg-white font-serif text-[14px] font-bold italic text-[#102243] active:bg-slate-100">I</button>
                <button type="button" aria-label="Insert checklist item" onClick={insertChecklist} className="inline-flex h-9 shrink-0 items-center gap-1 rounded-[10px] border border-slate-200 bg-white px-2.5 font-display text-[12px] font-extrabold text-[#102243] active:bg-slate-100">☑ List</button>
                <span className="mx-0.5 h-6 w-px shrink-0 bg-slate-200" aria-hidden />
                <button
                  type="button"
                  aria-pressed={listening}
                  aria-label={listening ? "Stop voice dictation" : "Start voice dictation"}
                  onClick={toggleListen}
                  className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 font-display text-[12.5px] font-extrabold transition active:scale-95 ${listening ? "border-rose-300 bg-rose-50 text-rose-600" : "border-[#c7dbfc] bg-[#e8f0fe] text-[#2456e6]"}`}
                >
                  {listening ? (
                    <span aria-hidden className="inline-block h-2 w-2 shrink-0 rounded-full bg-rose-500 animate-pulse motion-reduce:animate-none" />
                  ) : (
                    <MicIcon />
                  )}
                  {listening ? "Stop" : "Speak"}
                </button>
                <span className="ml-auto inline-flex h-9 shrink-0 items-center rounded-full border border-slate-200 bg-white p-0.5" role="group" aria-label="Dictation language">
                  {(["en-IN", "hi-IN"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      aria-pressed={voiceLang === l}
                      onClick={() => setVoiceLang(l)}
                      className={`h-full rounded-full px-2.5 text-[11px] font-extrabold ${voiceLang === l ? "bg-[#2456e6] text-white" : "text-slate-500"}`}
                    >
                      {l === "en-IN" ? "EN" : "HI"}
                    </button>
                  ))}
                </span>
              </div>
              {voiceInterim ? (
                <p className="mx-4 mt-2 rounded-[12px] bg-[#e8f0fe] px-3 py-2 text-[13px] font-medium italic text-[#2456e6]">“{voiceInterim}…”</p>
              ) : null}
              {voiceNote ? (
                <p role="alert" className="mx-4 mt-2 rounded-[12px] border border-amber-200 bg-amber-50 px-3 py-2 text-[12.5px] font-semibold text-amber-800">{voiceNote}</p>
              ) : null}
              {!voiceSupported ? (
                <p className="mx-4 mt-2 text-[12px] font-medium text-slate-400">Voice dictation needs Chrome (Android/desktop). Typing works everywhere.</p>
              ) : null}
              <div className="mx-4 mt-3 grid grid-cols-[1fr_auto] items-start gap-3">
                <label className="block min-w-0">
                  <span className={labelCls}>Tags</span>
                  <input className={inputCls} aria-label="Tags (comma separated)" value={tagsText} onChange={(e) => { setTagsText(e.target.value); queueDraftSave({ id: editingId, title, body, tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean), entryDate }); }} placeholder="work, reflections" />
                </label>
                <label className="mt-2 flex h-[50px] shrink-0 items-center gap-2 whitespace-nowrap text-[13px] font-bold text-slate-600">
                  <input type="checkbox" checked={bookmarked} onChange={(e) => setBookmarked(e.target.checked)} className="h-5 w-5 accent-[#2456e6]" />
                  Bookmark
                </label>
              </div>
              <p className="mx-4 mb-4 mt-3 text-[11.5px] font-medium text-slate-400">Unsaved text autosaves as a draft on this server and restores next visit.</p>
            </section>
          ) : null}

          <div className="mt-6 flex items-baseline justify-between gap-3">
            <h2 className="font-display text-[16px] font-extrabold text-[#0b1b3a]">Recent Entries</h2>
            {showSearch ? (
              <button
                type="button"
                onClick={() => { setSearch(""); setBookmarkedOnly(false); }}
                className="shrink-0 font-display text-[12.5px] font-extrabold text-[#2456e6] underline underline-offset-2"
              >
                View All ›
              </button>
            ) : null}
          </div>

          <div className="mt-3 space-y-3">
            {loading ? (
              <SkeletonRows count={3} />
            ) : loadError && entries.length === 0 ? (
              <ErrorStateSection
                info={loadError}
                title="Journal couldn’t load"
                body="Your entries couldn’t be loaded, so this list is paused rather than showing a misleading empty diary."
                onRetry={() => {
                  setLoading(true);
                  setLoadError(null);
                  void load();
                }}
              />
            ) : entries.length === 0 ? (
              <div className="rounded-[20px] border-2 border-dashed border-slate-300 bg-white/70 px-5 py-10 text-center">
                <p className="font-display text-[16px] font-extrabold text-[#102243]">No entries yet</p>
                <p className="mt-1 text-[13px] font-medium text-slate-500">Your first honest page is one tap away.</p>
                <button
                  type="button"
                  onClick={openNew}
                  className="mt-4 min-h-[44px] rounded-[12px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] px-5 font-display text-[13px] font-extrabold text-white shadow-[0_8px_18px_rgba(36,86,230,0.30)] active:scale-[0.98]"
                >
                  ✎ Write your first entry
                </button>
              </div>
            ) : (
              entries.map((entry) => {
                const d = new Date(`${entry.entry_date}T12:00:00`);
                const valid = !Number.isNaN(d.getTime());
                const weekday = valid ? d.toLocaleDateString("en-IN", { weekday: "short", timeZone: "Asia/Kolkata" }) : "";
                const dayMonth = valid
                  ? d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })
                  : entry.entry_date;
                return (
                <div
                  key={entry.id}
                  className={`cv-auto rounded-[20px] p-[1.5px] transition-all ${
                    entry.bookmarked
                      ? "bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-300 shadow-[0_6px_18px_rgba(245,158,11,0.12)]"
                      : "bg-gradient-to-r from-blue-300 via-indigo-200 to-slate-200 shadow-[0_6px_18px_rgba(36,86,230,0.08)]"
                  }`}
                >
                <article className="relative overflow-hidden rounded-[18.5px] bg-white px-4 py-3.5">
                  <div className="flex items-start gap-3">
                    <div aria-hidden className="grid h-[54px] w-[46px] shrink-0 place-items-center rounded-[12px] bg-[#e8f0fe] text-center">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#2456e6]">{weekday}</p>
                        <p style={{ fontFamily: "var(--font-mono-task), monospace" }} className="text-[11px] font-extrabold leading-tight text-[#102243]">{dayMonth}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => openEdit(entry)} className="min-w-0 flex-1 text-left">
                      <span className="block truncate font-display text-[15.5px] font-extrabold leading-snug text-[#102243]">{entry.title || "Untitled"}</span>
                      {entry.body ? <span className="mt-0.5 line-clamp-2 overflow-hidden text-ellipsis break-words text-[13px] font-medium leading-relaxed text-slate-500">{entry.body}</span> : null}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === entry.id}
                      aria-label={entry.bookmarked ? "Remove bookmark" : "Bookmark"}
                      aria-pressed={entry.bookmarked}
                      onClick={() => void toggleBookmark(entry)}
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 text-[16px] ${entry.bookmarked ? "border-[#f5d9a8] bg-[#fff6e8] text-[#d97706]" : "border-slate-200 bg-white text-slate-300"}`}
                    >
                      ★
                    </button>
                  </div>
                  {(entry.tags || []).length > 0 ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 pl-[58px]">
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
                        <button type="button" disabled={busyId === entry.id} onClick={() => void removeEntry(entry.id)} className="font-display text-[12.5px] font-extrabold text-red-600 underline underline-offset-2 disabled:opacity-60">{busyId === entry.id ? "Deleting…" : "Yes, delete"}</button>
                        <button type="button" onClick={() => setConfirmDeleteId(null)} className="font-display text-[12.5px] font-extrabold text-slate-500">Keep</button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setConfirmDeleteId(entry.id)} className="ml-auto font-display text-[12.5px] font-extrabold text-slate-400">Delete</button>
                    )}
                  </div>
                  {entry.bookmarked ? (
                    <span aria-hidden className="absolute right-0 top-0 h-0 w-0 border-l-[22px] border-t-[22px] border-l-transparent border-t-amber-400" />
                  ) : null}
                </article>
                </div>
                );
              })
            )}
          </div>
        </main>
        <BottomNav active="Journal" />
      </div>
    </div>
  );
}
