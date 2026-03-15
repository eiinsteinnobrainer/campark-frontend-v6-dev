/**
 * push-console/types.ts
 * All types for the Push Console — self-contained, no external imports.
 */

// ─── Camera / Site (inlined from lib/types) ───────────────────────────────────

export interface ApiCamera {
  camera_id: string;
  name: string | null;
  project_id: number;
  site_id: number;
  site_name: string;
  brand: string | null;
  model: string | null;
  ingest_protocol: string;
  status: "ONLINE" | "STALE" | "OFFLINE" | "UNKNOWN";
  last_seen_at: string | null;
  ftp_pending: boolean | null;
  ftp_username: string | null;
  ftp_password: string | null;
}

export interface ApiSite {
  id: number;
  name: string;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  camera_count: number;
}

// ─── Push Console types ───────────────────────────────────────────────────────

export type AuthType = "bearer" | "apikey" | "basic" | "none";
export type PushScope = "project" | "site" | "camera";
export type TestStatus = "idle" | "running" | "ok" | "fail";
export type LogFilter = "all" | "ok" | "err";

export interface CustomHeader {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

/**
 * A "client" is one external server/endpoint that receives push notifications.
 * Each client has its own endpoint, auth config, payload scope, and schedule.
 */
export interface PushClient {
  id: string;
  name: string;
  description: string;

  // ── Endpoint
  endpoint: string;

  // ── Auth (one of: bearer / apikey / basic / none)
  authType: AuthType;
  bearerToken: string;       // AuthType="bearer"  → Authorization: Bearer <token>
  apiKeyHeader: string;      // AuthType="apikey"  → <header>: <value>
  apiKeyValue: string;
  basicUser: string;         // AuthType="basic"   → Authorization: Basic base64(user:pass)
  basicPass: string;

  // ── Custom headers (beyond auth — e.g. X-Project-ID, X-Region)
  customHeaders: CustomHeader[];

  // ── What to push
  scope: PushScope;
  selectedCameraIds: string[];
  selectedSiteIds: number[];

  // ── When to push
  intervalSeconds: number;
  maxRetries: number;
  retryBackoffSeconds: number;

  // ── State
  paused: boolean;
  createdAt: number;

  // ── Live analytics (accumulated)
  successCount: number;
  errorCount: number;
  lastSeenAt: number | null;
  lastStatusCode: number | null;
  avgLatencyMs: number;
}

export interface PushLogEntry {
  id: string;
  ts: number;
  clientId?: string;
  clientName?: string;
  status: number;
  target: string;
  detail: string;
  ok: boolean;
  latencyMs: number;
}

export interface SessionStats {
  sent: number;
  errors: number;
  avgMs: number;
  rateCurrent: number;
  rateLimit: number;
  rateResetIn: number;
}
