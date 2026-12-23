/* Unsaved-work stash (localStorage, this device only).
 *
 * When a session expires mid-use, the central 401 handler redirects to login.
 * Pages stash in-progress drafts here so the work survives re-login and is
 * restored with a "Restored your unsaved work" note. Entries are cleared by
 * the owning page after a successful save, and everything is cleared on
 * sign-out. The stash never leaves the device. */

const STASH_KEY = "ascend-unsaved-v1";
const RETURN_KEY = "ascend-return-to";

type Stash = Record<string, unknown>;

function readAll(): Stash {
  try {
    const raw = window.localStorage.getItem(STASH_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Stash)
      : {};
  } catch {
    return {};
  }
}

function writeAll(stash: Stash): void {
  try {
    window.localStorage.setItem(STASH_KEY, JSON.stringify(stash));
  } catch {
    /* storage full/blocked — stash is best-effort */
  }
}

export function stashUnsaved(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  const stash = readAll();
  stash[key] = value;
  writeAll(stash);
}

export function readUnsaved<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  const value = readAll()[key];
  return (value ?? null) as T | null;
}

export function clearUnsaved(key?: string): void {
  if (typeof window === "undefined") return;
  if (!key) {
    try {
      window.localStorage.removeItem(STASH_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  const stash = readAll();
  delete stash[key];
  writeAll(stash);
}

/** Where to return after login (path only, set by the 401 handler / login page). */
export function stashReturnTo(path: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RETURN_KEY, path);
  } catch {
    /* ignore */
  }
}

export function takeReturnTo(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(RETURN_KEY);
    if (value) window.localStorage.removeItem(RETURN_KEY);
    return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
  } catch {
    return null;
  }
}
