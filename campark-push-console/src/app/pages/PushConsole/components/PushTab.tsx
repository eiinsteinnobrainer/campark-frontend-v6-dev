/**
 * PushTab.tsx
 *
 * Main push configuration tab.
 * Three cards: What to push / Where to push / When to push.
 * Right column: payload preview + session stats + send controls.
 */

import { useState, useMemo } from "react";
import { Search, Play, Square, Send, ChevronDown } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import type { PushConfig, PushScope, AuthType, SessionStats } from "./pushConsoleTypes";
import type { ApiCamera, ApiSite } from "../../lib/api";

// ─── Props ────────────────────────────────────────────────────────────────────

interface PushTabProps {
  cameras: ApiCamera[];
  sites: ApiSite[];
  config: PushConfig;
  onConfigChange: (updates: Partial<PushConfig>) => void;
  stats: SessionStats;
  schedulerRunning: boolean;
  onStartScheduler: () => void;
  onStopScheduler: () => void;
  onSendOnce: () => void;
}

// ─── Scope button ─────────────────────────────────────────────────────────────

function ScopeButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "px-3 py-1.5 rounded-md text-xs font-medium border transition-all",
        active
          ? "bg-[#3fb950]/10 text-[#3fb950] border-[#3fb950]/35"
          : "bg-[#0f1115] text-[#9da7b3] border-[#2a2f36] hover:text-[#e6edf3] hover:border-[#444c56]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

// ─── Chip ─────────────────────────────────────────────────────────────────────

function SelectChip({
  selected,
  online,
  label,
  onClick,
}: {
  selected: boolean;
  online: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={!online}
      className={[
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border transition-all",
        selected
          ? "bg-[#58a6ff]/10 text-[#58a6ff] border-[#58a6ff]/35"
          : online
            ? "bg-[#1c2128] text-[#9da7b3] border-[#2a2f36] hover:text-[#e6edf3] hover:border-[#444c56]"
            : "bg-[#1c2128] text-[#6e7681] border-[#2a2f36] opacity-50 cursor-not-allowed",
      ].join(" ")}
    >
      <span
        className={[
          "w-1.5 h-1.5 rounded-full flex-shrink-0",
          online ? "bg-[#3fb950]" : "bg-[#6e7681]",
        ].join(" ")}
      />
      {label}
    </button>
  );
}

// ─── Auth pills ───────────────────────────────────────────────────────────────

function AuthPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "px-3 py-1 rounded-full text-[11px] font-mono border transition-all",
        active
          ? "bg-[#58a6ff]/10 text-[#58a6ff] border-[#58a6ff]/35"
          : "bg-[#0f1115] text-[#9da7b3] border-[#2a2f36] hover:text-[#e6edf3]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

// ─── Interval quick-pick ──────────────────────────────────────────────────────

const INTERVAL_PRESETS = [
  { label: "5s", value: 5 },
  { label: "10s", value: 10 },
  { label: "30s", value: 30 },
  { label: "1m", value: 60 },
  { label: "5m", value: 300 },
];

// ─── Payload builder (simplified) ────────────────────────────────────────────

function buildPayloadPreview(
  scope: PushScope,
  selectedCamIds: string[],
  cameras: ApiCamera[],
): string {
  const selected =
    scope === "project"
      ? cameras
      : cameras.filter((c) => selectedCamIds.includes(c.camera_id));

  const payload = {
    project: cameras[0]?.project_id ?? null,
    timestamp: new Date().toISOString(),
    cameras: selected.slice(0, 3).map((c) => ({
      id: c.camera_id,
      zone_state: "occupied",
      count: Math.floor(Math.random() * 5),
      capacity: 5,
      yolo_confidence: 0.92,
      last_update: new Date().toISOString(),
    })),
    ...(selected.length > 3 ? { "// note": `...and ${selected.length - 3} more cameras` } : {}),
  };

  return JSON.stringify(payload, null, 2);
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export function PushTab({
  cameras,
  sites,
  config,
  onConfigChange,
  stats,
  schedulerRunning,
  onStartScheduler,
  onStopScheduler,
  onSendOnce,
}: PushTabProps) {
  const [camSearch, setCamSearch] = useState("");
  const [siteSearch, setSiteSearch] = useState("");
  const [rawMode, setRawMode] = useState(false);
  const [customInterval, setCustomInterval] = useState(config.intervalSeconds.toString());
  const [customUnit, setCustomUnit] = useState<"sec" | "min" | "hr">("sec");

  const unitMultiplier = { sec: 1, min: 60, hr: 3600 };

  // Filtered lists
  const filteredCameras = useMemo(() => {
    const q = camSearch.toLowerCase();
    return cameras.filter(
      (c) =>
        c.camera_id.toLowerCase().includes(q) ||
        (c.name ?? "").toLowerCase().includes(q),
    );
  }, [cameras, camSearch]);

  const filteredSites = useMemo(() => {
    const q = siteSearch.toLowerCase();
    return sites.filter((s) => s.name.toLowerCase().includes(q));
  }, [sites, siteSearch]);

  // Auto payload
  const autoPayload = useMemo(
    () => buildPayloadPreview(config.scope, config.selectedCameraIds, cameras),
    [config.scope, config.selectedCameraIds, cameras],
  );

  const payloadBytes = new TextEncoder().encode(config.rawJsonOverride ?? autoPayload).length;
  const payloadKb = (payloadBytes / 1024).toFixed(1);
  const payloadWarn = payloadBytes > 51200; // >50KB

  const toggleCamera = (id: string) => {
    const next = config.selectedCameraIds.includes(id)
      ? config.selectedCameraIds.filter((x) => x !== id)
      : [...config.selectedCameraIds, id];
    onConfigChange({ selectedCameraIds: next });
  };

  const toggleSite = (id: number) => {
    const next = config.selectedSiteIds.includes(id)
      ? config.selectedSiteIds.filter((x) => x !== id)
      : [...config.selectedSiteIds, id];
    onConfigChange({ selectedSiteIds: next });
  };

  const applyCustomInterval = (val: string, unit: "sec" | "min" | "hr") => {
    const n = parseInt(val);
    if (!isNaN(n) && n > 0) {
      onConfigChange({ intervalSeconds: n * unitMultiplier[unit] });
    }
  };

  const selectionSummary =
    config.scope === "project"
      ? "All cameras in project"
      : config.scope === "camera"
        ? `${config.selectedCameraIds.length} camera${config.selectedCameraIds.length !== 1 ? "s" : ""} selected`
        : `${config.selectedSiteIds.length} site${config.selectedSiteIds.length !== 1 ? "s" : ""} selected`;

  return (
    <div className="grid grid-cols-2 gap-4">

      {/* ── LEFT COLUMN ── */}
      <div className="flex flex-col gap-3">

        {/* SCOPE CARD */}
        <div className="bg-[#1c2128] border border-[#2a2f36] rounded-lg p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6e7681] mb-3">
            What to push
          </p>
          <div className="flex gap-2 flex-wrap">
            {(["project", "site", "camera"] as PushScope[]).map((s) => (
              <ScopeButton
                key={s}
                active={config.scope === s}
                onClick={() => onConfigChange({ scope: s })}
              >
                {s === "project" ? "Whole project" : s === "site" ? "By site" : "By camera"}
              </ScopeButton>
            ))}
          </div>

          {/* Camera picker */}
          {config.scope === "camera" && (
            <div className="mt-3 space-y-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[#6e7681]" />
                <Input
                  className="pl-7 h-7 bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs font-mono placeholder:text-[#6e7681] focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50"
                  placeholder={`Search ${cameras.length} cameras…`}
                  value={camSearch}
                  onChange={(e) => setCamSearch(e.target.value)}
                />
              </div>
              <div className="max-h-28 overflow-y-auto border border-[#2a2f36] rounded-md p-2 bg-[#0f1115]">
                <div className="flex flex-wrap gap-1.5">
                  {filteredCameras.map((c) => (
                    <SelectChip
                      key={c.camera_id}
                      label={c.camera_id}
                      selected={config.selectedCameraIds.includes(c.camera_id)}
                      online={c.status === "ONLINE"}
                      onClick={() => toggleCamera(c.camera_id)}
                    />
                  ))}
                  {filteredCameras.length === 0 && (
                    <p className="text-[11px] text-[#6e7681] font-mono py-2 w-full text-center">
                      No cameras match
                    </p>
                  )}
                </div>
              </div>
              <p className="text-[10px] text-[#6e7681] font-mono">{selectionSummary}</p>
            </div>
          )}

          {/* Site picker */}
          {config.scope === "site" && (
            <div className="mt-3 space-y-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[#6e7681]" />
                <Input
                  className="pl-7 h-7 bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs font-mono placeholder:text-[#6e7681] focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50"
                  placeholder={`Search ${sites.length} sites…`}
                  value={siteSearch}
                  onChange={(e) => setSiteSearch(e.target.value)}
                />
              </div>
              <div className="max-h-28 overflow-y-auto border border-[#2a2f36] rounded-md p-2 bg-[#0f1115]">
                <div className="flex flex-wrap gap-1.5">
                  {filteredSites.map((s) => (
                    <SelectChip
                      key={s.id}
                      label={s.name}
                      selected={config.selectedSiteIds.includes(s.id)}
                      online={true}
                      onClick={() => toggleSite(s.id)}
                    />
                  ))}
                </div>
              </div>
              <p className="text-[10px] text-[#6e7681] font-mono">{selectionSummary}</p>
            </div>
          )}

          {config.scope === "project" && (
            <p className="mt-3 text-[11px] text-[#6e7681]">
              All {cameras.length} cameras in this project will be included.
            </p>
          )}
        </div>

        {/* DESTINATION CARD */}
        <div className="bg-[#1c2128] border border-[#2a2f36] rounded-lg p-4 space-y-3">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6e7681]">
            Where to push
          </p>
          <div className="space-y-1.5">
            <Label className="text-xs text-[#9da7b3]">Destination URL</Label>
            <Input
              value={config.destinationUrl}
              onChange={(e) => onConfigChange({ destinationUrl: e.target.value })}
              placeholder="https://your-server.com/webhook"
              className="h-8 bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs font-mono placeholder:text-[#6e7681] focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs text-[#9da7b3]">Auth</Label>
            <div className="flex gap-1.5 flex-wrap">
              {(["bearer", "apikey", "none"] as AuthType[]).map((t) => (
                <AuthPill key={t} active={config.authType === t} onClick={() => onConfigChange({ authType: t })}>
                  {t === "bearer" ? "Bearer token" : t === "apikey" ? "API key" : "None"}
                </AuthPill>
              ))}
            </div>
            {config.authType !== "none" && (
              <Input
                value={config.authValue}
                onChange={(e) => onConfigChange({ authValue: e.target.value })}
                placeholder={config.authType === "bearer" ? "eyJhbGciOiJIUzI1NiIs…" : "sk-xxxxxxxxxxxx"}
                className="h-8 bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs font-mono placeholder:text-[#6e7681] focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50"
              />
            )}
          </div>
        </div>

        {/* INTERVAL CARD */}
        <div className="bg-[#1c2128] border border-[#2a2f36] rounded-lg p-4 space-y-3">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6e7681]">
            When to push
          </p>

          {/* Presets + custom */}
          <div>
            <Label className="text-xs text-[#9da7b3] mb-2 block">Interval</Label>
            <div className="flex items-center gap-1.5 flex-wrap">
              {INTERVAL_PRESETS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => {
                    onConfigChange({ intervalSeconds: p.value });
                    setCustomInterval(p.value.toString());
                    setCustomUnit("sec");
                  }}
                  className={[
                    "px-2.5 py-1 rounded-md text-[11px] font-mono border transition-all",
                    config.intervalSeconds === p.value
                      ? "bg-[#d29922]/10 text-[#d29922] border-[#d29922]/35"
                      : "bg-[#0f1115] text-[#9da7b3] border-[#2a2f36] hover:text-[#e6edf3] hover:border-[#444c56]",
                  ].join(" ")}
                >
                  {p.label}
                </button>
              ))}

              {/* Custom input */}
              <div className="flex items-center border border-[#2a2f36] rounded-md overflow-hidden bg-[#0f1115]">
                <input
                  type="number"
                  min={1}
                  value={customInterval}
                  onChange={(e) => {
                    setCustomInterval(e.target.value);
                    applyCustomInterval(e.target.value, customUnit);
                  }}
                  className="w-12 px-2 py-1 text-[11px] font-mono text-[#e6edf3] bg-transparent border-none outline-none text-center"
                />
                <select
                  value={customUnit}
                  onChange={(e) => {
                    const u = e.target.value as "sec" | "min" | "hr";
                    setCustomUnit(u);
                    applyCustomInterval(customInterval, u);
                  }}
                  className="py-1 pl-1 pr-1 text-[11px] font-mono text-[#9da7b3] bg-transparent border-l border-[#2a2f36] outline-none cursor-pointer"
                >
                  <option value="sec">sec</option>
                  <option value="min">min</option>
                  <option value="hr">hr</option>
                </select>
              </div>
            </div>
          </div>

          {/* Retry */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-[10px] text-[#6e7681]">Max retries</Label>
              <Input
                type="number"
                min={0}
                max={10}
                value={config.maxRetries}
                onChange={(e) => onConfigChange({ maxRetries: parseInt(e.target.value) || 0 })}
                className="h-7 bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs font-mono focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] text-[#6e7681]">Backoff (s)</Label>
              <Input
                type="number"
                min={1}
                value={config.retryBackoffSeconds}
                onChange={(e) => onConfigChange({ retryBackoffSeconds: parseInt(e.target.value) || 1 })}
                className="h-7 bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs font-mono focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50"
              />
            </div>
          </div>

          {/* Rate bar */}
          <div>
            <div className="h-1 bg-[#2a2f36] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#3fb950] rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (stats.rateCurrent / stats.rateLimit) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-[10px] text-[#6e7681] font-mono">
                {stats.rateCurrent} / {stats.rateLimit} req/min
              </span>
              <span className="text-[10px] text-[#6e7681] font-mono">
                Reset in {stats.rateResetIn}s
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT COLUMN ── */}
      <div className="flex flex-col gap-3">

        {/* PAYLOAD PREVIEW */}
        <div className="bg-[#1c2128] border border-[#2a2f36] rounded-lg p-4 flex-1">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6e7681]">
              Payload preview
            </p>
            <div className="flex items-center gap-2">
              <span className={["text-[10px] font-mono", payloadWarn ? "text-[#d29922]" : "text-[#6e7681]"].join(" ")}>
                ~{payloadKb} KB
              </span>
              <div className="flex items-center gap-1.5">
                <span className={["text-[10px]", rawMode ? "text-[#d29922] font-medium" : "text-[#6e7681]"].join(" ")}>
                  Raw
                </span>
                <button
                  onClick={() => {
                    setRawMode((v) => !v);
                    if (!rawMode) {
                      onConfigChange({ rawJsonOverride: autoPayload });
                    } else {
                      onConfigChange({ rawJsonOverride: null });
                    }
                  }}
                  className={[
                    "relative w-8 h-4 rounded-full border transition-all",
                    rawMode
                      ? "bg-[#d29922] border-[#d29922]"
                      : "bg-[#2a2f36] border-[#2a2f36]",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all",
                      rawMode ? "left-4" : "left-0.5",
                    ].join(" ")}
                  />
                </button>
              </div>
            </div>
          </div>

          <textarea
            readOnly={!rawMode}
            value={config.rawJsonOverride ?? autoPayload}
            onChange={(e) => onConfigChange({ rawJsonOverride: e.target.value })}
            className={[
              "w-full h-44 resize-none rounded-md p-3 text-[11px] font-mono leading-relaxed outline-none transition-all",
              "bg-[#0f1115] border",
              rawMode
                ? "border-[#d29922]/50 text-[#e6edf3] cursor-text focus:border-[#d29922]"
                : "border-[#2a2f36] text-[#9da7b3] cursor-default",
            ].join(" ")}
            spellCheck={false}
          />
          <p className={[
            "text-[10px] font-mono mt-1.5",
            rawMode ? "text-[#d29922]" : "text-[#6e7681]",
          ].join(" ")}>
            {rawMode
              ? "Raw mode — editing manually. Toggle off to reset to auto-generated payload."
              : "Read-only — toggle Raw to edit manually"}
          </p>
        </div>

        {/* SESSION STATS */}
        <div className="bg-[#1c2128] border border-[#2a2f36] rounded-lg p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6e7681] mb-3">
            This session
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Sent", value: stats.sent, color: "text-[#3fb950]" },
              { label: "Errors", value: stats.errors, color: "text-[#f85149]" },
              { label: "Avg ms", value: stats.avgMs, color: "text-[#e6edf3]" },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-[#0f1115] rounded-md p-2.5">
                <p className="text-[10px] text-[#6e7681] uppercase tracking-wide">{label}</p>
                <p className={`font-mono text-xl font-medium mt-0.5 ${color}`}>{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* SEND BUTTONS */}
        <div className="flex flex-col gap-2">
          <Button
            onClick={schedulerRunning ? onStopScheduler : onStartScheduler}
            className={[
              "w-full h-10 font-semibold gap-2 transition-all",
              schedulerRunning
                ? "bg-[#f85149] hover:bg-[#f85149]/90 text-white"
                : "bg-[#3fb950] hover:bg-[#3fb950]/90 text-black",
            ].join(" ")}
          >
            {schedulerRunning ? (
              <><Square className="w-3.5 h-3.5" /> Stop scheduler</>
            ) : (
              <><Play className="w-3.5 h-3.5" /> Start scheduler</>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={onSendOnce}
            className="w-full h-9 text-[#9da7b3] border-[#2a2f36] hover:text-[#e6edf3] hover:border-[#444c56] hover:bg-transparent gap-2 text-xs"
          >
            <Send className="w-3.5 h-3.5" />
            Send once now
          </Button>
        </div>
      </div>
    </div>
  );
}
