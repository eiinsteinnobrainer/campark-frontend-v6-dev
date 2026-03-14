/**
 * PushConsolePage.tsx
 *
 * Top-level page component for the Push Console.
 * Orchestrates all tabs: Push, Clients, Logs, Routes.
 *
 * Route: /projects/:projectId/push-console  (or wherever you wire it)
 *
 * Usage in routes.ts:
 *   { path: "push-console", element: <PushConsolePage /> }
 */

import { useState, useCallback } from "react";
import { PushTab } from "./components/PushTab";
import { ClientsTab } from "./components/ClientsTab";
import { LogsTab } from "./components/LogsTab";
import { RoutesTab } from "./components/RoutesTab";
import { usePushScheduler } from "./hooks/usePushScheduler";
import { usePushRoutes } from "./hooks/usePushRoutes";
import type { PushConfig, PushClient, SessionStats } from "./pushConsoleTypes";
import type { SiteOption, SiteRouteRule } from "../ApiConsole/apiConsoleTypes";

// ─── Types ────────────────────────────────────────────────────────────────────

type TabId = "push" | "clients" | "logs" | "routes";

// ─── Mock data — replace with real API calls ──────────────────────────────────
// In production: useEffect(() => { api.getCameras().then(setCameras) }, [])

const MOCK_CAMERAS = [
  { camera_id: "CAM-001", name: "North Entrance", project_id: 1, site_id: 1, site_name: "Site A", brand: null, model: null, ingest_protocol: "ftp", status: "ONLINE" as const, last_seen_at: null, ftp_pending: null, ftp_username: null, ftp_password: null },
  { camera_id: "CAM-002", name: "South Gate", project_id: 1, site_id: 1, site_name: "Site A", brand: null, model: null, ingest_protocol: "ftp", status: "ONLINE" as const, last_seen_at: null, ftp_pending: null, ftp_username: null, ftp_password: null },
  { camera_id: "CAM-003", name: "East Lot", project_id: 1, site_id: 2, site_name: "Site B", brand: null, model: null, ingest_protocol: "ftp", status: "STALE" as const, last_seen_at: null, ftp_pending: null, ftp_username: null, ftp_password: null },
  { camera_id: "CAM-004", name: "West Bay", project_id: 1, site_id: 2, site_name: "Site B", brand: null, model: null, ingest_protocol: "ftp", status: "OFFLINE" as const, last_seen_at: null, ftp_pending: null, ftp_username: null, ftp_password: null },
];

const MOCK_SITES = [
  { id: 1, name: "Site A — North Lot", location: null, latitude: null, longitude: null, city: null, camera_count: 2 },
  { id: 2, name: "Site B — South Lot", location: null, latitude: null, longitude: null, city: null, camera_count: 2 },
  { id: 3, name: "Site C — East Entrance", location: null, latitude: null, longitude: null, city: null, camera_count: 0 },
];

const MOCK_SITE_OPTIONS: SiteOption[] = MOCK_SITES.map((s) => ({ id: s.id, name: s.name }));

const MOCK_CLIENTS: PushClient[] = [
  { id: "cli_8a2f", name: "Dashboard Client A", endpoint: "https://dashboard.example.com/webhook/parking", host: "dashboard.example.com", proto: "https", authType: "bearer", successCount: 1204, errorCount: 3, lastSeenAt: Date.now() - 2000, paused: false },
  { id: "cli_3c9e", name: "Mobile App Backend", endpoint: "https://api.mobileapp.io/push/v2/occupancy", host: "api.mobileapp.io", proto: "https", authType: "apikey", successCount: 887, errorCount: 9, lastSeenAt: Date.now() - 34000, paused: false },
  { id: "cli_0d1b", name: "Legacy Monitor", endpoint: "http://192.168.1.55/ingest", host: "192.168.1.55", proto: "http", authType: "none", successCount: 250, errorCount: 0, lastSeenAt: Date.now() - 300000, paused: false },
];

// ─── Default config ───────────────────────────────────────────────────────────

const DEFAULT_CONFIG: PushConfig = {
  scope: "camera",
  selectedCameraIds: ["CAM-001", "CAM-003"],
  selectedSiteIds: [],
  destinationUrl: "",
  authType: "bearer",
  authValue: "",
  apiKeyHeader: "x-api-key",
  apiKeyValue: "",
  intervalSeconds: 30,
  maxRetries: 3,
  retryBackoffSeconds: 5,
  rawJsonOverride: null,
};

// ─── Tab button ───────────────────────────────────────────────────────────────

function TabButton({
  active,
  onClick,
  badge,
  children,
}: {
  active: boolean;
  onClick: () => void;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all",
        active
          ? "text-[#e6edf3] border-[#3fb950]"
          : "text-[#9da7b3] border-transparent hover:text-[#e6edf3]",
      ].join(" ")}
    >
      {children}
      {badge && (
        <span className={[
          "font-mono text-[10px] px-1.5 py-0.5 rounded-full",
          active ? "bg-[#3fb950]/15 text-[#3fb950]" : "bg-[#2a2f36] text-[#6e7681]",
        ].join(" ")}>
          {badge}
        </span>
      )}
    </button>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export function PushConsolePage() {
  const [activeTab, setActiveTab] = useState<TabId>("push");
  const [config, setConfig] = useState<PushConfig>(DEFAULT_CONFIG);
  const [clients, setClients] = useState<PushClient[]>(MOCK_CLIENTS);

  const { running, stats, logs, start, stop, fireOnce, clearLogs } = usePushScheduler();
  const { routes, addRoute, removeRoute } = usePushRoutes();

  // Patch config fields
  const patchConfig = useCallback((updates: Partial<PushConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  }, []);

  // Build the push callback — replace mock with real API call
  const buildPushCallback = useCallback(() => {
    return async () => {
      // TODO: replace with real fetch to your proxy endpoint
      // POST /api/push/dispatch { config, payload }
      await new Promise((r) => setTimeout(r, 80 + Math.random() * 200));
      const ok = Math.random() > 0.05;
      return {
        ok,
        status: ok ? 200 : 500,
        latencyMs: Math.floor(120 + Math.random() * 80),
        target: config.destinationUrl || "https://example.com/webhook",
        detail: ok
          ? `${config.selectedCameraIds.length} cameras · ${config.scope}`
          : "Internal server error",
      };
    };
  }, [config]);

  const handleStart = useCallback(() => {
    start(buildPushCallback(), config.intervalSeconds * 1000);
  }, [start, buildPushCallback, config.intervalSeconds]);

  const handleStop = useCallback(() => stop(), [stop]);

  const handleSendOnce = useCallback(() => {
    fireOnce(buildPushCallback());
  }, [fireOnce, buildPushCallback]);

  const handleTogglePause = useCallback((id: string) => {
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, paused: !c.paused } : c)),
    );
  }, []);

  // Existing rules adapter for AddRouteModal
  const existingRules: SiteRouteRule[] = routes.map((r) => ({
    id: r.id,
    siteId: r.siteId,
    presetId: "",
    url: r.url,
  }));

  return (
    <div className="flex flex-col h-full bg-[#0f1115]">

      {/* ── Page header ── */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2f36] bg-[#161b22]">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-[#3fb950]/15 border border-[#3fb950]/30 flex items-center justify-center">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3fb950] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3fb950]" />
            </span>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-[#e6edf3]">Push Console</h1>
            <p className="text-[11px] text-[#6e7681] font-mono">POC_Project_01 · main</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#3fb950]/10 border border-[#3fb950]/30">
          <span className="w-1.5 h-1.5 rounded-full bg-[#3fb950] animate-pulse" />
          <span className="text-[11px] font-mono font-medium text-[#3fb950]">Operational</span>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex items-center border-b border-[#2a2f36] bg-[#161b22] px-6">
        <TabButton active={activeTab === "push"} onClick={() => setActiveTab("push")} badge={running ? "live" : undefined}>
          Push
        </TabButton>
        <TabButton active={activeTab === "clients"} onClick={() => setActiveTab("clients")} badge={clients.length.toString()}>
          Clients
        </TabButton>
        <TabButton active={activeTab === "logs"} onClick={() => setActiveTab("logs")} badge={logs.length > 0 ? logs.length.toString() : undefined}>
          Logs
        </TabButton>
        <TabButton active={activeTab === "routes"} onClick={() => setActiveTab("routes")} badge={routes.length > 0 ? routes.length.toString() : undefined}>
          Routes
        </TabButton>
      </div>

      {/* ── Tab content ── */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === "push" && (
          <PushTab
            cameras={MOCK_CAMERAS}
            sites={MOCK_SITES}
            config={config}
            onConfigChange={patchConfig}
            stats={stats}
            schedulerRunning={running}
            onStartScheduler={handleStart}
            onStopScheduler={handleStop}
            onSendOnce={handleSendOnce}
          />
        )}
        {activeTab === "clients" && (
          <ClientsTab
            clients={clients}
            onTogglePause={handleTogglePause}
          />
        )}
        {activeTab === "logs" && (
          <LogsTab
            logs={logs}
            onClear={clearLogs}
          />
        )}
        {activeTab === "routes" && (
          <RoutesTab
            routes={routes}
            siteOptions={MOCK_SITE_OPTIONS}
            existingRules={existingRules}
            onAddRoute={addRoute}
            onRemoveRoute={removeRoute}
          />
        )}
      </div>
    </div>
  );
}
