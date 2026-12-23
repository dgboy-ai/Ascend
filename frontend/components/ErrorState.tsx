"use client";

import { ApiError } from "@/lib/api";

/* Shared error UI. Three variants:
 * - "full":    whole-page failure (load gate) with retry.
 * - "section": one failed panel among working content.
 * - "inline":  alert strip for mutation failures, with targeted retry.
 * Technical detail (status/kind/code/raw field messages) stays behind a
 * collapsed <details> so users see guidance, not machinery. */

export type ErrorInfo = { status: number; kind: string; code?: string; message: string; fields?: { field: string; message: string }[] };

export function errorInfo(err: unknown, fallback = "Something went wrong. Try again."): ErrorInfo {
  if (err instanceof ApiError) {
    return { status: err.status, kind: err.kind, code: err.code, message: err.message, fields: err.fields };
  }
  if (err instanceof Error) return { status: 0, kind: "network", message: err.message || fallback };
  return { status: 0, kind: "unknown", message: fallback };
}

export function friendlyTitle(info: ErrorInfo): string {
  switch (info.kind) {
    case "network":
      return "Can’t reach the server";
    case "timeout":
      return "Server is taking too long";
    case "server":
      return "Server error";
    case "auth":
      return "Session expired";
    case "validation":
      return "Check the highlighted details";
    default:
      return "Something went wrong";
  }
}

export function friendlyBody(info: ErrorInfo): string {
  switch (info.kind) {
    case "network":
      return "The Ascend server isn’t responding right now. Check your connection, then try again. Your saved data is safe on the server.";
    case "timeout":
      return "The server took too long to respond. Try again in a moment — your saved data is safe.";
    case "server":
      return "The server hit a problem. Your saved data is safe — please try again in a moment.";
    case "auth":
      return "Your session has expired. Sign in again to continue — unsaved work on this device is kept.";
    default:
      return info.message;
  }
}

function Technical({ info }: { info: ErrorInfo }) {
  const lines = [
    info.status > 0 ? `HTTP ${info.status}` : `Kind: ${info.kind}`,
    info.code ? `Code: ${info.code}` : null,
    info.message,
    ...(info.fields ?? []).map((f) => `${f.field}: ${f.message}`),
  ].filter(Boolean);
  return (
    <details className="mt-4 w-full text-left">
      <summary className="cursor-pointer text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
        Technical detail
      </summary>
      <p className="mt-2 break-words rounded-[10px] border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-500">
        {lines.join(" · ")}
      </p>
    </details>
  );
}

type Props = {
  info: ErrorInfo;
  onRetry?: () => void;
  retryLabel?: string;
  title?: string;
  body?: string;
};

const RETRY_CLASS =
  "inline-flex min-h-[44px] items-center justify-center rounded-[12px] bg-gradient-to-r from-[#2f6fed] to-[#2456e6] px-5 font-display text-[14px] font-extrabold text-white shadow-[0_8px_18px_rgba(36,86,230,0.30)] active:scale-[0.99] disabled:opacity-60";

export function ErrorStateFull({ info, onRetry, retryLabel = "Try again", title, body }: Props) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <span aria-hidden className="grid h-16 w-16 place-items-center rounded-[20px] border-2 border-red-200 bg-red-50 text-[28px] shadow-sm">
        ⚠
      </span>
      <h1 className="mt-5 font-display text-[24px] font-extrabold leading-tight text-[#0b1b3a]">
        {title ?? friendlyTitle(info)}
      </h1>
      <p className="mt-2.5 max-w-[330px] text-[14px] font-medium leading-relaxed text-slate-500">
        {body ?? friendlyBody(info)}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={`${RETRY_CLASS} mt-6 w-full max-w-[320px]`}>
          {retryLabel}
        </button>
      )}
      <div className="w-full max-w-[330px]">
        <Technical info={info} />
      </div>
    </main>
  );
}

export function ErrorStateSection({ info, onRetry, retryLabel = "Retry", title, body }: Props) {
  return (
    <div role="alert" className="rounded-[16px] border-2 border-red-200 bg-red-50/70 px-4 py-4 text-center">
      <p className="text-[18px]" aria-hidden>
        ⚠
      </p>
      <p className="mt-1 font-display text-[15px] font-extrabold text-[#0b1b3a]">{title ?? friendlyTitle(info)}</p>
      <p className="mx-auto mt-1 max-w-[320px] text-[13px] font-medium leading-relaxed text-slate-500">
        {body ?? friendlyBody(info)}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={`${RETRY_CLASS} mt-3`}>
          {retryLabel}
        </button>
      )}
      <Technical info={info} />
    </div>
  );
}

export function ErrorInline({ info, onRetry, retryLabel = "Retry" }: Props) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-[14px] border-2 border-red-200 bg-red-50 px-4 py-3"
    >
      <span aria-hidden className="mt-0.5 text-[16px] leading-none">
        ⚠
      </span>
      <p className="min-w-0 flex-1 text-[13px] font-semibold leading-snug text-red-900">{info.message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-[10px] bg-[#2456e6] px-3.5 py-2 font-display text-[12px] font-extrabold text-white active:scale-[0.98]"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}
