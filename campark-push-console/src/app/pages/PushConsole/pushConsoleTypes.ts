/**
 * PushConsole - Type Definitions
 * Matches CamPark v6 type conventions.
 */

export type AuthType = "bearer" | "apikey" | "none";
export type PushScope = "project" | "site" | "camera";
export type TestStatus = "idle" | "running" | "ok" | "fail";
export type LogFilter = "all" | "ok" | "err";

// ─── Route ────────────────────────────────────────────────────────────────────

export interface SiteRoute {
  id: string;
  siteId: number;
  siteName: string;
  cameraCount: number;
  url: string;
  authType: AuthType;
  authValue: string;
  status: "active" | "degraded" | "failing";
}

// ─── Client ───────────────────────────────────────────────────────────────────

export interface PushClient {
  id: string;
  name: string;
  endpoint: string;
  host: string;
  proto: "https" | "http";
  authType: AuthType;
  successCount: number;
  errorCount: number;
  lastSeenAt: number | null; // unix ms
  paused: boolean;
}

// ─── Log entry ────────────────────────────────────────────────────────────────

export interface PushLogEntry {
  id: string;
  ts: number; // unix ms
  status: number;
  target: string;
  detail: string;
  ok: boolean;
  latencyMs: number;
}

// ─── Session stats ────────────────────────────────────────────────────────────

export interface SessionStats {
  sent: number;
  errors: number;
  avgMs: number;
  rateCurrent: number;
  rateLimit: number;
  rateResetIn: number; // seconds
}

// ─── Push config (what the scheduler uses) ───────────────────────────────────

export interface PushConfig {
  scope: PushScope;
  selectedCameraIds: string[];
  selectedSiteIds: number[];
  destinationUrl: string;
  authType: AuthType;
  authValue: string;
  apiKeyHeader: string;
  apiKeyValue: string;
  intervalSeconds: number;
  maxRetries: number;
  retryBackoffSeconds: number;
  rawJsonOverride: string | null; // null = use auto-generated payload
}
