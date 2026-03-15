/**
 * push-console/index.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * CamPark Push Console — standalone, self-contained component.
 *
 * WHAT IS THIS?
 * The Push Console lets you register external HTTP endpoints ("clients") that
 * automatically receive parking occupancy events whenever cameras detect
 * changes. Each client is fully configurable: destination URL, authentication
 * method (Bearer / API Key / Basic / None), custom request headers, delivery
 * scope (whole project, by site, or by camera), push interval, and retry
 * policy. Built-in analytics track per-client success rate, latency, and
 * delivery history. A live log feed shows every push attempt in real time.
 *
 * FOLDER STRUCTURE (isolated — no imports outside this folder)
 *   index.tsx              ← this file (page + mock data + tab shell)
 *   types.ts               ← all TypeScript types
 *   ui.tsx                 ← Button, Input, Label, cn (no Radix/shadcn deps)
 *   ClientsTab.tsx         ← CRUD table
 *   AnalyticsTab.tsx       ← aggregate stats + per-client breakdown
 *   LogsTab.tsx            ← live log feed
 *   AddEditClientModal.tsx ← 4-step wizard modal
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useCallback } from "react";
import { ClientsTab }   from "./ClientsTab";
import { AnalyticsTab } from "./AnalyticsTab";
import { LogsTab }       from "./LogsTab";
import type { PushClient, PushLogEntry, ApiCamera, ApiSite } from "./types";

const MOCK_CAMERAS: ApiCamera[] = [
  { camera_id: "CAM-001", name: "North Entrance", project_id: 1, site_id: 1, site_name: "Site A", brand: null, model: null, ingest_protocol: "ftp", status: "ONLINE",  last_seen_at: null, ftp_pending: null, ftp_username: null, ftp_password: null },
  { camera_id: "CAM-002", name: "South Gate",     project_id: 1, site_id: 1, site_name: "Site A", brand: null, model: null, ingest_protocol: "ftp", status: "ONLINE",  last_seen_at: null, ftp_pending: null, ftp_username: null, ftp_password: null },
  { camera_id: "CAM-003", name: "East Lot",        project_id: 1, site_id: 2, site_name: "Site B", brand: null, model: null, ingest_protocol: "ftp", status: "STALE",   last_seen_at: null, ftp_pending: null, ftp_username: null, ftp_password: null },
  { camera_id: "CAM-004", name: "West Bay",        project_id: 1, site_id: 2, site_name: "Site B", brand: null, model: null, ingest_protocol: "ftp", status: "OFFLINE", last_seen_at: null, ftp_pending: null, ftp_username: null, ftp_password: null },
];

const MOCK_SITES: ApiSite[] = [
  { id: 1, name: "Site A — North Lot",      location: null, latitude: null, longitude: null, city: null, camera_count: 2 },
  { id: 2, name: "Site B — South Lot",      location: null, latitude: null, longitude: null, city: null, camera_count: 2 },
  { id: 3, name: "Site C — East Entrance",  location: null, latitude: null, longitude: null, city: null, camera_count: 0 },
];

const MOCK_CLIENTS: PushClient[] = [
  { id: "cli_8a2f", name: "Dashboard Client A", description: "Main customer-facing parking dashboard", endpoint: "https://dashboard.example.com/webhook/parking", authType: "bearer", bearerToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example", apiKeyHeader: "x-api-key", apiKeyValue: "", basicUser: "", basicPass: "", customHeaders: [{ id: "h1", key: "X-CamPark-Version", value: "6.0", enabled: true }], scope: "project", selectedCameraIds: [], selectedSiteIds: [], intervalSeconds: 30, maxRetries: 3, retryBackoffSeconds: 5, paused: false, createdAt: Date.now() - 86400000 * 7, successCount: 1204, errorCount: 3, lastSeenAt: Date.now() - 2000, lastStatusCode: 200, avgLatencyMs: 142 },
  { id: "cli_3c9e", name: "Mobile App Backend", description: "iOS/Android app real-time occupancy feed", endpoint: "https://api.mobileapp.io/push/v2/occupancy", authType: "apikey", bearerToken: "", apiKeyHeader: "x-app-token", apiKeyValue: "sk-mobile-xxxxxxxxxxxx", basicUser: "", basicPass: "", customHeaders: [{ id: "h2", key: "X-Project-ID", value: "proj_001", enabled: true }, { id: "h3", key: "X-Region", value: "my-sg-1", enabled: true }], scope: "camera", selectedCameraIds: ["CAM-001", "CAM-002"], selectedSiteIds: [], intervalSeconds: 10, maxRetries: 5, retryBackoffSeconds: 3, paused: false, createdAt: Date.now() - 86400000 * 14, successCount: 887, errorCount: 9, lastSeenAt: Date.now() - 34000, lastStatusCode: 200, avgLatencyMs: 98 },
  { id: "cli_0d1b", name: "Legacy On-Prem Monitor", description: "Internal display board at site office", endpoint: "http://192.168.1.55/ingest", authType: "basic", bearerToken: "", apiKeyHeader: "x-api-key", apiKeyValue: "", basicUser: "admin", basicPass: "changeme", customHeaders: [], scope: "site", selectedCameraIds: [], selectedSiteIds: [1], intervalSeconds: 60, maxRetries: 1, retryBackoffSeconds: 10, paused: false, createdAt: Date.now() - 86400000 * 30, successCount: 250, errorCount: 0, lastSeenAt: Date.now() - 300000, lastStatusCode: 200, avgLatencyMs: 44 },
];

const MOCK_LOGS: PushLogEntry[] = [
  { id: "log_1", ts: Date.now() - 2000,  clientId: "cli_8a2f", clientName: "Dashboard Client A",    ok: true,  status: 200, latencyMs: 141, target: "https://dashboard.example.com/webhook/parking", detail: "project · 4 cameras" },
  { id: "log_2", ts: Date.now() - 12000, clientId: "cli_3c9e", clientName: "Mobile App Backend",    ok: true,  status: 200, latencyMs: 96,  target: "https://api.mobileapp.io/push/v2/occupancy",    detail: "camera · CAM-001, CAM-002" },
  { id: "log_3", ts: Date.now() - 32000, clientId: "cli_8a2f", clientName: "Dashboard Client A",    ok: false, status: 500, latencyMs: 0,   target: "https://dashboard.example.com/webhook/parking", detail: "Internal server error — retry 1/3" },
  { id: "log_4", ts: Date.now() - 62000, clientId: "cli_0d1b", clientName: "Legacy On-Prem Monitor", ok: true, status: 200, latencyMs: 43,  target: "http://192.168.1.55/ingest",                    detail: "site · Site A — North Lot" },
  { id: "log_5", ts: Date.now() - 92000, clientId: "cli_3c9e", clientName: "Mobile App Backend",    ok: true,  status: 200, latencyMs: 101, target: "https://api.mobileapp.io/push/v2/occupancy",    detail: "camera · CAM-001, CAM-002" },
];

type TabId = "clients" | "analytics" | "logs";

function TabButton({ active, onClick, badge, children }: { active: boolean; onClick: () => void; badge?: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={["flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap", active ? "text-[#e6edf3] border-[#3fb950]" : "text-[#9da7b3] border-transparent hover:text-[#e6edf3]"].join(" ")}>
      {children}
      {badge && (<span className={["font-mono text-[10px] px-1.5 py-0.5 rounded-full", active ? "bg-[#3fb950]/15 text-[#3fb950]" : "bg-[#2a2f36] text-[#6e7681]"].join(" ")}>{badge}</span>)}
    </button>
  );
}

export function PushConsolePage() {
  const [activeTab, setActiveTab] = useState<TabId>("clients");
  const [clients,   setClients]   = useState<PushClient[]>(MOCK_CLIENTS);
  const [logs,      setLogs]      = useState<PushLogEntry[]>(MOCK_LOGS);

  const handleAddClient    = useCallback((c: PushClient) => setClients((p) => [...p, c]), []);
  const handleUpdateClient = useCallback((c: PushClient) => setClients((p) => p.map((x) => x.id === c.id ? c : x)), []);
  const handleDeleteClient = useCallback((id: string)    => setClients((p) => p.filter((x) => x.id !== id)), []);
  const handleTogglePause  = useCallback((id: string)    => setClients((p) => p.map((x) => x.id === id ? { ...x, paused: !x.paused } : x)), []);
  const handleClearLogs    = useCallback(()              => setLogs([]), []);

  const handleTestClient = useCallback(async (client: PushClient): Promise<PushLogEntry> => {
    await new Promise((r) => setTimeout(r, 900 + Math.random() * 400));
    const ok        = client.endpoint.startsWith("https://") ? Math.random() > 0.08 : Math.random() > 0.25;
    const latencyMs = Math.floor(80 + Math.random() * 120);
    const entry: PushLogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ts: Date.now(), clientId: client.id, clientName: client.name,
      status: ok ? 200 : (Math.random() > 0.5 ? 500 : 401),
      target: client.endpoint,
      detail: ok ? `test ping · ${client.scope} scope · ${latencyMs}ms` : "test ping failed — check endpoint or auth",
      ok, latencyMs,
    };
    setLogs((p) => [entry, ...p].slice(0, 200));
    setClients((p) => p.map((c) => {
      if (c.id !== client.id) return c;
      return ok
        ? { ...c, successCount: c.successCount + 1, lastSeenAt: Date.now(), lastStatusCode: 200, avgLatencyMs: Math.round((c.avgLatencyMs * c.successCount + latencyMs) / (c.successCount + 1)) }
        : { ...c, errorCount: c.errorCount + 1, lastStatusCode: entry.status };
    }));
    return entry;
  }, []);

  const activeCount = clients.filter((c) => !c.paused).length;

  return (
    <div className="flex flex-col h-screen min-h-0 bg-[#0f1115]">
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2f36] bg-[#161b22] flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-[#3fb950]/15 border border-[#3fb950]/30 flex items-center justify-center"><span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3fb950] opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-[#3fb950]" /></span></div>
          <div><h1 className="text-sm font-semibold text-[#e6edf3]">Push Console</h1><p className="text-[11px] text-[#6e7681] font-mono">CamPark v6 · multi-client webhook management</p></div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-3 text-[10px] font-mono text-[#6e7681]"><span><span className="text-[#e6edf3]">{clients.length}</span> clients</span><span className="w-px h-3 bg-[#2a2f36]" /><span><span className="text-[#3fb950]">{activeCount}</span> active</span></div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#3fb950]/10 border border-[#3fb950]/30"><span className="w-1.5 h-1.5 rounded-full bg-[#3fb950] animate-pulse" /><span className="text-[11px] font-mono font-medium text-[#3fb950]">Operational</span></div>
        </div>
      </div>
      <div className="px-6 py-3 border-b border-[#2a2f36] bg-[#161b22]/60 flex-shrink-0">
        <p className="text-[11px] text-[#6e7681] leading-relaxed max-w-3xl">Register external HTTP endpoints that automatically receive parking occupancy events whenever cameras detect changes. Configure auth, headers, push scope, interval, and retries per client. <span className="text-[#9da7b3]">Clients → </span>add &amp; manage endpoints · <span className="text-[#9da7b3]">Analytics → </span>delivery stats · <span className="text-[#9da7b3]">Logs → </span>live push feed</p>
      </div>
      <div className="flex items-center border-b border-[#2a2f36] bg-[#161b22] px-6 flex-shrink-0 overflow-x-auto">
        <TabButton active={activeTab === "clients"}   onClick={() => setActiveTab("clients")}   badge={clients.length.toString()}>Clients</TabButton>
        <TabButton active={activeTab === "analytics"} onClick={() => setActiveTab("analytics")}>Analytics</TabButton>
        <TabButton active={activeTab === "logs"}      onClick={() => setActiveTab("logs")}      badge={logs.length > 0 ? logs.length.toString() : undefined}>Logs</TabButton>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === "clients"   && <ClientsTab clients={clients} cameras={MOCK_CAMERAS} sites={MOCK_SITES} onAddClient={handleAddClient} onUpdateClient={handleUpdateClient} onDeleteClient={handleDeleteClient} onTogglePause={handleTogglePause} onTestClient={handleTestClient} />}
        {activeTab === "analytics" && <AnalyticsTab clients={clients} />}
        {activeTab === "logs"      && <LogsTab logs={logs} onClear={handleClearLogs} />}
      </div>
    </div>
  );
}
