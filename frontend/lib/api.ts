/* API client for the Ascend backend (FastAPI).
 * Session-cookie auth: every request sends credentials; mutations send the
 * X-Ascend-CSRF header required by the API and an Idempotency-Key. */

/* Same-origin by default: the Next.js server proxies /api/* to the backend
 * (see next.config.ts rewrites), so this works on PC, phone LAN, and the
 * deployed domain with no CORS/localhost traps. */
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";

export type ApiErrorKind = "auth" | "validation" | "domain" | "network" | "timeout" | "server" | "http";

export type ApiFieldError = { field: string; message: string };

export class ApiError extends Error {
  status: number;
  kind: ApiErrorKind;
  /** Machine code parsed from the backend's "code: message" domain detail, when present. */
  code?: string;
  /** Per-field messages from a FastAPI 422 array detail, when present. */
  fields?: ApiFieldError[];
  constructor(
    status: number,
    message: string,
    opts?: { kind?: ApiErrorKind; code?: string; fields?: ApiFieldError[] }
  ) {
    super(message);
    this.status = status;
    this.kind = opts?.kind ?? kindForStatus(status);
    this.code = opts?.code;
    this.fields = opts?.fields;
  }
}

function kindForStatus(status: number): ApiErrorKind {
  if (status === 401 || status === 403) return "auth";
  if (status === 422) return "validation";
  if (status >= 500) return "server";
  return "http";
}

/* Central session-expiry hook. Registered once by <SessionHandler/> in the
 * root layout: any 401 outside the login page stashes returnTo and redirects
 * to /login?next=…&expired=1. Page-level catches remain as a second net. */
let unauthorizedHandler: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function notifyUnauthorized(status: number): void {
  if (status !== 401 || !unauthorizedHandler) return;
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/login")) return;
  unauthorizedHandler();
}

const REQUEST_TIMEOUT_MS = 25_000;

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

async function requestOnce<T>(path: string, method: Method, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET") {
    headers["X-Ascend-CSRF"] = "1";
    headers["Idempotency-Key"] =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: "include",
      cache: "no-store",
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(0, "The server took too long to respond. Check your connection and try again.", {
        kind: "timeout",
      });
    }
    throw new ApiError(0, "Could not reach the Ascend server. Check your connection and try again.", {
      kind: "network",
    });
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 204) return undefined as T;
  let textBody = "";
  try {
    textBody = await res.text();
  } catch {
    /* body read failed — fall through to status-based handling */
  }
  let data: Record<string, unknown> = {};
  let parsedJson = false;
  try {
    const parsed: unknown = JSON.parse(textBody);
    if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
      data = parsed as Record<string, unknown>;
      parsedJson = true;
    }
  } catch {
    /* plain-text/HTML body (backend or proxy 500) — handled below */
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let code: string | undefined;
    let fields: ApiFieldError[] | undefined;
    let kind = kindForStatus(res.status);
    const detail = data?.detail;
    if (typeof detail === "string") {
      const match = /^([a-z][a-z_]*_[a-z_]+):\s+(.+)$/.exec(detail);
      if (match) {
        code = match[1];
        message = match[2];
        kind = res.status === 422 ? "validation" : "domain";
      } else {
        message = detail;
      }
    } else if (Array.isArray(detail)) {
      // FastAPI validation errors: [{loc, msg, type}, ...]
      fields = [];
      for (const item of detail as Array<{ loc?: unknown; msg?: unknown }>) {
        const msg = typeof item?.msg === "string" ? item.msg : "Invalid value";
        const loc = Array.isArray(item?.loc) ? item.loc.filter((p) => p !== "body") : [];
        fields.push({ field: loc.join(".") || "value", message: msg });
      }
      if (fields.length > 0) message = fields[0].message;
      kind = "validation";
    } else if (res.status >= 500) {
      message = "The server ran into a problem. Your saved data is safe — try again in a moment.";
    } else if (textBody.trim() && !textBody.trimStart().startsWith("<")) {
      message = textBody.trim().slice(0, 200);
    }
    const error = new ApiError(res.status, message, { kind, code, fields });
    notifyUnauthorized(res.status);
    throw error;
  }
  if (!parsedJson) {
    throw new ApiError(res.status, "Received an unexpected response from the server.", { kind: "server" });
  }
  return data as T;
}

/* In-flight GET dedupe: StrictMode double-effects and simultaneous page
 * bootstraps share one network request per path. Mutations never dedupe. */
const inFlightGets = new Map<string, Promise<unknown>>();

function request<T>(path: string, method: Method, body?: unknown): Promise<T> {
  if (method !== "GET") return requestOnce<T>(path, method, body);
  const existing = inFlightGets.get(path);
  if (existing) return existing as Promise<T>;
  const pending = requestOnce<T>(path, method, body).finally(() => {
    inFlightGets.delete(path);
  });
  inFlightGets.set(path, pending);
  return pending;
}

export type TodayAssignment = {
  id: string;
  campaign_slug: string;
  campaign_title: string;
  assignment_kind: string;
  planned_minutes: number | null;
  is_compulsory: boolean;
  status: "validated" | "not_validated";
  pass_count: number;
  attempts: number;
  failed_attempts: number;
  backlog_item_id: string | null;
  focus_started_at: string | null;
  focus_paused_at?: string | null;
  focus_accumulated_seconds?: number;
  effort_minutes: number | null;
  effort_source: string | null;
};

export type TodayPayload = {
  mission_id: string;
  operational_date: string;
  state: string;
  covered_by_protection: boolean;
  season: { id: string; name: string } | null;
  season_day: number | null;
  assignments: TodayAssignment[];
  validated_count: number;
  assignment_count: number;
  planned_total_minutes: number;
  started_at: string | null;
  finished_at: string | null;
  elapsed_minutes: number | null;
  extra_work_status: string;
  report_id: string | null;
};

export type OnboardingSeason = {
  id: string;
  name: string;
  objectives: string;
  status: string;
  activation_date: string | null;
  original_start_date: string | null;
  original_end_date: string | null;
  planned_eligible_days: number | null;
  campaigns: {
    slug: string;
    title: string;
    mode: string;
    planned_minutes: number | null;
    is_compulsory: boolean;
    scheduled_days?: number;
  }[];
};

export type OnboardingStatus = {
  completed: boolean;
  step: string;
  season: OnboardingSeason | null;
};

export type CompletedSeason = {
  id: string;
  name: string;
  activation_date: string | null;
  completion_date: string | null;
  eligible_days: number;
  missions_finished: number;
  fully_fulfilled: number;
  partially_fulfilled: number;
  zero_validated: number;
  validated_commitments: number;
};

export type BootstrapPayload = {
  user: { id: string; email: string; display_name: string };
  settings: { timezone: string; quiet_start: string; quiet_end: string } | null;
  visit: { operational_date: string; first_today: boolean };
  onboarding: OnboardingStatus;
  completed_season: CompletedSeason | null;
  today: TodayPayload | null;
};

export type AttemptResult = {
  assignment_id: string;
  attempt_number: number;
  pass_count: number;
  passed: boolean;
  status: string;
  attempts: number;
  failed_attempts: number;
  effort_minutes?: number | null;
  effort_source?: string | null;
};

export type FinishResult = {
  report_id: string;
  outcome: string;
  already_finished: boolean;
  report: Record<string, unknown>;
};

export function getBootstrap(): Promise<BootstrapPayload> {
  return request<BootstrapPayload>("/bootstrap", "GET");
}

export function getOnboarding(): Promise<OnboardingStatus> {
  return request<OnboardingStatus>("/onboarding", "GET");
}

export function setOnboardingStep(step: string): Promise<OnboardingStatus> {
  return request<OnboardingStatus>("/onboarding/step", "PUT", { step });
}

export type SeasonPlanPayload = {
  name?: string;
  objectives?: string;
  original_start_date?: string | null;
  original_end_date?: string | null;
  planned_eligible_days?: number | null;
  campaigns?: {
    slug: string;
    mode?: string;
    planned_minutes?: number;
    is_compulsory?: boolean;
    scheduled_days?: number;
  }[];
  remove_campaign_slugs?: string[];
};

export function patchDraftSeason(payload: SeasonPlanPayload): Promise<OnboardingStatus> {
  return request<OnboardingStatus>("/onboarding/draft", "PATCH", payload);
}

export function acceptSeason(payload?: SeasonPlanPayload): Promise<{
  completed: boolean;
  step: string;
  season: OnboardingSeason | null;
  today: TodayPayload | null;
}> {
  return request("/onboarding/accept-season", "POST", payload ?? {});
}

export type PlannedSeason = OnboardingSeason;

export type PlanSeasonInput = {
  id: string;
  name?: string;
  objectives?: string;
  original_start_date?: string | null;
  original_end_date?: string | null;
  planned_eligible_days?: number | null;
  campaigns?: {
    slug: string;
    mode?: string;
    planned_minutes?: number;
    is_compulsory?: boolean;
    scheduled_days?: number;
  }[];
  remove_campaign_slugs?: string[];
};

export type PlanPayload = {
  seasons: PlannedSeason[];
  carryover_from?: { slug: string; title: string }[];
};

export function getPlan(): Promise<PlanPayload> {
  return request<PlanPayload>("/onboarding/plan", "GET");
}

export function savePlan(seasons: PlanSeasonInput[]): Promise<PlanPayload> {
  return request<PlanPayload>("/onboarding/plan", "PUT", { seasons });
}

export function getToday(): Promise<TodayPayload> {
  return request<TodayPayload>("/today", "GET");
}

export function startToday(): Promise<TodayPayload> {
  return request<TodayPayload>("/today/start", "POST", {});
}

export function startFocus(assignmentId: string): Promise<{
  assignment_id: string;
  focus_started_at: string;
  focus_paused_at?: string | null;
  focus_accumulated_seconds?: number;
  already_started: boolean;
}> {
  return request(`/today/campaigns/${assignmentId}/focus-start`, "POST", {});
}

export function pauseFocus(assignmentId: string): Promise<{
  assignment_id: string;
  focus_started_at: string;
  focus_paused_at: string;
  focus_accumulated_seconds: number;
}> {
  return request(`/today/campaigns/${assignmentId}/focus-pause`, "POST", {});
}

export function resumeFocus(assignmentId: string): Promise<{
  assignment_id: string;
  focus_started_at: string;
  focus_paused_at: null;
  focus_accumulated_seconds: number;
}> {
  return request(`/today/campaigns/${assignmentId}/focus-resume`, "POST", {});
}

export function submitAttempt(
  assignmentId: string,
  answers: boolean[],
  effortOverrideMinutes?: number
): Promise<AttemptResult> {
  return request<AttemptResult>(`/today/campaigns/${assignmentId}/validation-attempts`, "POST", {
    answers,
    ...(effortOverrideMinutes !== undefined
      ? { effort_override_minutes: effortOverrideMinutes }
      : {}),
  });
}

export function finishToday(extraWorkStatus: string, incompleteConfirmed: boolean): Promise<FinishResult> {
  return request<FinishResult>("/today/finish", "POST", {
    extra_work_status: extraWorkStatus,
    incomplete_confirmed: incompleteConfirmed,
  });
}

export function login(email: string, password: string): Promise<{ id: string; email: string }> {
  return request("/auth/login", "POST", { email, password });
}

export function registerOwner(
  email: string,
  password: string,
  displayName: string
): Promise<{ id: string; email: string }> {
  return request("/auth/register-owner", "POST", {
    email,
    password,
    display_name: displayName,
  });
}

export function resetPassword(
  email: string,
  recoveryCode: string,
  newPassword: string
): Promise<{ ok: boolean; message: string }> {
  return request("/auth/reset-password", "POST", {
    email,
    recovery_code: recoveryCode,
    new_password: newPassword,
  });
}

export function issueRecoveryCode(): Promise<{ recovery_code: string; message: string }> {
  return request("/auth/recovery-code", "POST", {});
}

export type ProfilePayload = {
  display_name: string; headline: string; program_name: string; institution: string;
  cgpa: string | null; graduation_year: number | null; semester: string;
  primary_language: string; career_targets: string[]; about: string;
  links: Record<string, string>; avatar_color: string;
};

export type UserSettingsPayload = {
  timezone_name: string; quiet_start: string; quiet_end: string;
  notify_unstarted: boolean; notify_unfinished: boolean; notify_next_day: boolean;
  dsa_current_task_num?: number; resolution_text?: string;
};

export type Commit45Progress = {
  start: string; end: string; total_goal: number; per_day: number;
  solved_self: number; learned: number; total_done: number;
  days: { day: string; self_count: number; learned_count: number }[];
};

export type ProtectionPayload = {
  id: string; reason_category: string; activated_at: string | null;
  deactivated_at: string | null; deactivated_by: string | null;
  superseded_by_id: string | null; covered_dates: string[]; planned_expiry: string | null;
};

export type JournalEntryPayload = {
  id: string; title: string; body: string; entry_date: string;
  tags: string[]; bookmarked: boolean; created_at: string; updated_at: string;
};

export type NotificationPayload = {
  id: string; kind: string; state: string; title: string; body: string;
  operational_date: string; scheduled_for: string | null;
  delivered_at: string | null; read_at: string | null; created_at: string;
};

export type MetricsOverview = {
  season: OnboardingSeason | null;
  season_day: number;
  commitment_streak: { current: number; last_date: string | null };
  communication_streak: { current: number; last_date: string | null };
  pending_reconciliations: number;
  active_episodes: { id: string; trigger_type: string; required_consecutive_fully_fulfilled: number | null }[];
  confirmed_avoidable_dates: string[];
  showup_year: { year: number; count: number; goal: number; last_date: string | null };
};

export type MissionHistoryItem = {
  mission_id: string; operational_date: string; state: string; outcome: string | null;
  validated_count: number; assignment_count: number; planned_total_minutes: number;
  elapsed_minutes: number | null; started_at: string | null; finished_at: string | null;
  report_id: string | null; reconciled: boolean; covered_by_protection: boolean;
};

export type BacklogItemPayload = {
  id: string; campaign_slug: string; campaign_title: string;
  planned_minutes: number | null; state: string; source_disposition: string | null;
  deferrals: { date?: string; reason?: string }[]; created_at: string | null;
};

export type PendingMission = {
  mission_id: string; operational_date: string | null; state: string;
  assignments: TodayAssignment[];
};

function qs(params: Record<string, string | number | boolean | undefined | null>): string {
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

export function getProfile(): Promise<ProfilePayload> { return request("/profile", "GET"); }
export function patchProfile(patch: Partial<ProfilePayload>): Promise<ProfilePayload> {
  return request("/profile", "PATCH", patch);
}
export function getUserSettings(): Promise<UserSettingsPayload> { return request("/settings", "GET"); }
export function getCommit45Progress(): Promise<Commit45Progress> { return request("/commit45/progress", "GET"); }
export function getAiTopicsProgress(): Promise<{ done: string[] }> { return request("/ai/topics/progress", "GET"); }
export function patchAiTopicCheck(topicKey: string, checkKey: string, done: boolean): Promise<{ done: string[] }> {
  return request("/ai/topics/check", "PATCH", { topic_key: topicKey, check_key: checkKey, done });
}
export function patchCommit45Day(day: string, selfCount: number, learnedCount: number): Promise<Commit45Progress> {
  return request("/commit45/day", "PATCH", { day, self_count: selfCount, learned_count: learnedCount });
}
export function patchUserSettings(patch: Partial<UserSettingsPayload>): Promise<UserSettingsPayload> {
  return request("/settings", "PATCH", patch);
}
export function getProtectionCurrent(): Promise<{ current: ProtectionPayload | null }> {
  return request("/protection/current", "GET");
}
export function getProtectionHistory(limit = 20): Promise<{ history: ProtectionPayload[] }> {
  return request(`/protection/history${qs({ limit })}`, "GET");
}
export function activateProtection(reasonCategory: string, reasonText?: string): Promise<ProtectionPayload> {
  return request("/protection/activate", "POST", { reason_category: reasonCategory, reason_text: reasonText ?? null });
}
export function deactivateProtection(): Promise<ProtectionPayload> {
  return request("/protection/deactivate", "POST", {});
}
export function renewProtection(reasonCategory: string | null, reasonText: string): Promise<ProtectionPayload> {
  return request("/protection/renew", "POST", { reason_category: reasonCategory, reason_text: reasonText });
}
export function getJournal(params: { search?: string; tag?: string; bookmarked?: boolean; limit?: number } = {}): Promise<{ entries: JournalEntryPayload[] }> {
  return request(`/journal${qs(params)}`, "GET");
}
export function createJournal(body: { title: string; body: string; entry_date?: string; tags: string[]; bookmarked?: boolean }): Promise<JournalEntryPayload> {
  return request("/journal", "POST", body);
}
export function patchJournal(id: string, patch: Partial<JournalEntryPayload>): Promise<JournalEntryPayload> {
  return request(`/journal/${id}`, "PATCH", patch);
}
export function deleteJournal(id: string): Promise<unknown> { return request(`/journal/${id}`, "DELETE"); }
export function getJournalDraft(): Promise<{ content: Record<string, unknown>; entry_id: string | null }> {
  return request("/journal/draft", "GET");
}
export function putJournalDraft(content: Record<string, unknown>): Promise<unknown> {
  return request("/journal/draft", "PUT", { content });
}
export function deleteJournalDraft(): Promise<unknown> { return request("/journal/draft", "DELETE"); }
export function getNotifications(limit = 50): Promise<{ notifications: NotificationPayload[]; unread_count: number }> {
  return request(`/notifications${qs({ limit })}`, "GET");
}
export function markNotificationRead(id: string): Promise<NotificationPayload> {
  return request(`/notifications/${id}/read`, "PATCH", {});
}
export function readAllNotifications(): Promise<unknown> { return request("/notifications/read-all", "POST", {}); }
export function getMetricsOverview(): Promise<MetricsOverview> { return request("/metrics/overview", "GET"); }
export function getMissionHistory(limit = 60, before?: string): Promise<{ missions: MissionHistoryItem[] }> {
  return request(`/history/missions${qs({ limit, before })}`, "GET");
}
export function getReports(limit = 50): Promise<{ reports: { id: string; outcome: string; elapsed_minutes: number; generated_at: string; payload: Record<string, unknown> }[] }> {
  return request(`/reports${qs({ limit })}`, "GET");
}
export function getReport(id: string): Promise<Record<string, unknown>> { return request(`/reports/${id}`, "GET"); }
export function getBacklog(state?: string, limit = 100): Promise<{ backlog: BacklogItemPayload[] }> {
  return request(`/backlog${qs({ state, limit })}`, "GET");
}
export function getPendingReconciliation(): Promise<{ pending: PendingMission[] }> {
  return request("/reconciliation/pending", "GET");
}
export function reconcileMission(missionId: string, dispositions: { assignment_id: string; disposition: string }[]): Promise<unknown> {
  return request(`/reconciliation/${missionId}`, "POST", { dispositions });
}
export function deferRecovery(reason: string): Promise<BacklogItemPayload> {
  return request("/today/recovery/defer", "POST", { reason });
}
export function amendAttempt(assignmentId: string, answers: boolean[], reason: string): Promise<AttemptResult & { amendment: boolean }> {
  return request(`/today/campaigns/${assignmentId}/amendments`, "POST", { answers, reason });
}
export function completeSeason(): Promise<unknown> { return request("/seasons/complete", "POST", {}); }
export function resetFresh(password: string): Promise<unknown> {
  return request("/account/reset-fresh", "POST", { password, confirm: "RESET" });
}

export function logout(): Promise<unknown> {
  return request("/auth/logout", "POST", {});
}

export function getVapidPublicKey(): Promise<{ public_key: string }> {
  return request("/push/vapid-public-key", "GET");
}
export function subscribePush(sub: { endpoint: string; p256dh: string; auth: string }): Promise<{ ok: boolean }> {
  return request("/push/subscriptions", "POST", sub);
}
export function unsubscribePush(): Promise<{ ok: boolean }> {
  return request("/push/subscriptions", "DELETE");
}
