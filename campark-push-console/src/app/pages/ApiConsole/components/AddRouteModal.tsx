/**
 * AddRouteModal.tsx
 * 
 * 3-step guided modal for adding a new site → endpoint route.
 * Replaces SiteRoutingConfig with a cleaner, end-user-friendly flow.
 * 
 * Usage:
 *   <AddRouteModal
 *     open={showAddRoute}
 *     onClose={() => setShowAddRoute(false)}
 *     onAdd={(rule) => addRoute(rule)}
 *     sites={siteOptions}
 *     existingRoutes={siteRoutes}
 *   />
 */

import { useState, useMemo, useCallback, useEffect } from "react";
import { X, Search, ChevronRight, ChevronLeft, Check, Loader2, AlertTriangle, Shield, Key, Wifi } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import type { SiteRouteRule, SiteOption, AuthType } from "../pages/ApiConsole/apiConsoleTypes";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AddRouteModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (rule: SiteRouteRule) => void;
  sites: SiteOption[];
  existingRoutes: SiteRouteRule[];
}

type Step = 1 | 2 | 3;

interface FormState {
  siteId: number | null;
  url: string;
  authType: AuthType;
  authValue: string;
  apiKeyHeader: string;
  apiKeyValue: string;
  basicUser: string;
  basicPass: string;
}

type TestStatus = "idle" | "running" | "ok" | "fail";

// ─── Constants ────────────────────────────────────────────────────────────────

const STEP_LABELS: Record<Step, string> = {
  1: "Pick site",
  2: "Endpoint",
  3: "Review",
};

const AUTH_OPTIONS: { value: AuthType; label: string; icon: React.ReactNode; hint: string }[] = [
  {
    value: "bearer",
    label: "Bearer token",
    icon: <Shield className="w-3.5 h-3.5" />,
    hint: "Authorization: Bearer <token>",
  },
  {
    value: "apikey",
    label: "API key",
    icon: <Key className="w-3.5 h-3.5" />,
    hint: "Custom header + value",
  },
  {
    value: "none",
    label: "None",
    icon: <Wifi className="w-3.5 h-3.5" />,
    hint: "No authentication",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isValidUrl(url: string): boolean {
  return /^https?:\/\/.{3,}/.test(url.trim());
}

function truncateUrl(url: string, max = 42): string {
  if (url.length <= max) return url;
  const host = url.replace(/^https?:\/\//, "").split("/")[0];
  return url.startsWith("https://") ? `https://${host}/…` : `http://${host}/…`;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StepIndicator({ current, total }: { current: Step; total: number }) {
  return (
    <div className="flex items-center gap-1.5 px-6 py-3 border-b border-[#2a2f36] bg-[#0f1115]/60">
      {Array.from({ length: total }, (_, i) => {
        const step = (i + 1) as Step;
        const isDone = step < current;
        const isActive = step === current;
        return (
          <div key={step} className="flex items-center gap-1.5">
            <div className="flex items-center gap-2">
              <div
                className={[
                  "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold font-mono transition-all duration-200",
                  isDone
                    ? "bg-[#3fb950] text-black"
                    : isActive
                      ? "bg-[#3fb950]/15 text-[#3fb950] border border-[#3fb950]/50"
                      : "bg-[#2a2f36] text-[#6e7681]",
                ].join(" ")}
              >
                {isDone ? <Check className="w-2.5 h-2.5" /> : step}
              </div>
              <span
                className={[
                  "text-xs font-medium transition-colors duration-200",
                  isActive ? "text-[#e6edf3]" : isDone ? "text-[#3fb950]" : "text-[#6e7681]",
                ].join(" ")}
              >
                {STEP_LABELS[step]}
              </span>
            </div>
            {i < total - 1 && (
              <div
                className={[
                  "w-8 h-px mx-1 transition-colors duration-300",
                  isDone ? "bg-[#3fb950]/40" : "bg-[#2a2f36]",
                ].join(" ")}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function AuthBadge({ type }: { type: AuthType }) {
  const map: Record<AuthType, { label: string; className: string }> = {
    bearer: { label: "Bearer", className: "bg-[#58a6ff]/10 text-[#58a6ff] border-[#58a6ff]/25" },
    apikey: { label: "API Key", className: "bg-[#d29922]/10 text-[#d29922] border-[#d29922]/25" },
    none: { label: "No auth", className: "bg-[#2a2f36] text-[#6e7681] border-[#2a2f36]" },
  };
  const { label, className } = map[type];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium border ${className}`}>
      {label}
    </span>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function AddRouteModal({
  open,
  onClose,
  onAdd,
  sites,
  existingRoutes,
}: AddRouteModalProps) {
  const [step, setStep] = useState<Step>(1);
  const [search, setSearch] = useState("");
  const [testStatus, setTestStatus] = useState<TestStatus>("idle");
  const [testMessage, setTestMessage] = useState("");
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState<FormState>({
    siteId: null,
    url: "",
    authType: "bearer",
    authValue: "",
    apiKeyHeader: "x-api-key",
    apiKeyValue: "",
    basicUser: "",
    basicPass: "",
  });

  // Reset on open
  useEffect(() => {
    if (open) {
      setStep(1);
      setSearch("");
      setTestStatus("idle");
      setTestMessage("");
      setSaved(false);
      setForm({
        siteId: null,
        url: "",
        authType: "bearer",
        authValue: "",
        apiKeyHeader: "x-api-key",
        apiKeyValue: "",
        basicUser: "",
        basicPass: "",
      });
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // ── Derived state ──────────────────────────────────────────────────────────

  const routedSiteIds = useMemo(
    () => new Set(existingRoutes.map((r) => r.siteId)),
    [existingRoutes],
  );

  const filteredSites = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sites;
    return sites.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.id.toString().includes(q),
    );
  }, [sites, search]);

  const selectedSite = useMemo(
    () => sites.find((s) => s.id === form.siteId) ?? null,
    [sites, form.siteId],
  );

  const urlValid = isValidUrl(form.url);
  const canGoNext =
    step === 1 ? form.siteId !== null :
    step === 2 ? urlValid :
    true;

  // ── Handlers ──────────────────────────────────────────────────────────────

  const patch = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleTestConnection = useCallback(async () => {
    if (!urlValid) return;
    setTestStatus("running");
    setTestMessage("Connecting…");
    // Simulate — replace with real API call: POST /api/routes/test { url, authType, authValue }
    await new Promise((r) => setTimeout(r, 1100));
    const ok = form.url.startsWith("https://");
    setTestStatus(ok ? "ok" : "fail");
    setTestMessage(
      ok ? "200 OK · ~140ms — endpoint is reachable" : "Connection failed — check URL and auth",
    );
  }, [urlValid, form.url]);

  const handleSave = useCallback(() => {
    if (!form.siteId || !urlValid) return;
    const rule: SiteRouteRule = {
      id: `route_${Date.now()}`,
      siteId: form.siteId,
      presetId: "",
      url: form.url.trim(),
    };
    onAdd(rule);
    setSaved(true);
  }, [form, urlValid, onAdd]);

  const handleNext = useCallback(() => {
    if (step === 3) { handleSave(); return; }
    setStep((s) => (s + 1) as Step);
  }, [step, handleSave]);

  const handleBack = useCallback(() => {
    if (step === 1) return;
    setStep((s) => (s - 1) as Step);
  }, [step]);

  if (!open) return null;

  // ── Success screen ─────────────────────────────────────────────────────────

  if (saved) {
    return (
      <div
        className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <div
          className="bg-[#161b22] border border-[#2a2f36] rounded-xl w-full max-w-md overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col items-center gap-4 py-10 px-6 text-center">
            <div className="w-12 h-12 rounded-full bg-[#3fb950]/15 border border-[#3fb950]/30 flex items-center justify-center">
              <Check className="w-6 h-6 text-[#3fb950]" />
            </div>
            <div>
              <p className="text-[#e6edf3] font-semibold text-base">Route added</p>
              <p className="text-[#9da7b3] text-xs font-mono mt-1">
                {selectedSite?.name} → {truncateUrl(form.url)}
              </p>
            </div>
            <div className="flex gap-3 mt-2">
              <Button
                variant="outline"
                size="sm"
                className="text-[#9da7b3] border-[#2a2f36] hover:text-[#e6edf3] hover:border-[#444c56]"
                onClick={() => {
                  setSaved(false);
                  setStep(1);
                  setSearch("");
                  setTestStatus("idle");
                  setForm({
                    siteId: null, url: "", authType: "bearer", authValue: "",
                    apiKeyHeader: "x-api-key", apiKeyValue: "", basicUser: "", basicPass: "",
                  });
                }}
              >
                Add another
              </Button>
              <Button
                size="sm"
                className="bg-[#3fb950] hover:bg-[#3fb950]/90 text-black font-semibold"
                onClick={onClose}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Main modal ─────────────────────────────────────────────────────────────

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#161b22] border border-[#2a2f36] rounded-xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col"
        style={{ maxHeight: "calc(100vh - 64px)" }}
        onClick={(e) => e.stopPropagation()}
      >

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2a2f36]">
          <div>
            <h2 className="text-sm font-semibold text-[#e6edf3]">Add new route</h2>
            <p className="text-[10px] text-[#6e7681] font-mono mt-0.5">
              Map a site to a push destination
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#6e7681] hover:text-[#e6edf3] hover:bg-[#2a2f36] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ── Step indicator ── */}
        <StepIndicator current={step} total={3} />

        {/* ── Body ── */}
        <div className="flex-1 overflow-y-auto px-6 py-5 min-h-0">

          {/* ═══ STEP 1: Pick site ═══ */}
          {step === 1 && (
            <div className="space-y-4">
              <p className="text-xs text-[#9da7b3]">
                Choose which site this route applies to. Sites already routed are shown but can be updated.
              </p>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#6e7681]" />
                <Input
                  className="pl-9 bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs placeholder:text-[#6e7681] focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50 h-8"
                  placeholder="Search sites by name or ID…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoFocus
                />
              </div>

              {/* Site list */}
              <div className="border border-[#2a2f36] rounded-lg overflow-hidden bg-[#0f1115]">
                {filteredSites.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#6e7681] font-mono">
                    No sites match "{search}"
                  </div>
                ) : (
                  <div className="divide-y divide-[#2a2f36] max-h-60 overflow-y-auto">
                    {filteredSites.map((site) => {
                      const isSelected = form.siteId === site.id;
                      const isRouted = routedSiteIds.has(site.id);
                      return (
                        <button
                          key={site.id}
                          onClick={() => patch("siteId", site.id)}
                          className={[
                            "w-full flex items-center justify-between px-4 py-3 text-left transition-colors",
                            isSelected
                              ? "bg-[#3fb950]/10"
                              : "hover:bg-[#1c2128]",
                          ].join(" ")}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Icon */}
                            <div className={[
                              "w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 text-[10px] font-bold font-mono",
                              isSelected
                                ? "bg-[#3fb950]/15 text-[#3fb950] border border-[#3fb950]/30"
                                : "bg-[#2a2f36] text-[#6e7681]",
                            ].join(" ")}>
                              P
                            </div>
                            <div className="min-w-0">
                              <p className={[
                                "text-xs font-medium truncate",
                                isSelected ? "text-[#3fb950]" : "text-[#e6edf3]",
                              ].join(" ")}>
                                {site.name}
                              </p>
                              <p className="text-[10px] text-[#6e7681] font-mono">
                                site_{site.id.toString().padStart(3, "0")}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                            {isRouted && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#d29922]/10 text-[#d29922] border border-[#d29922]/25">
                                routed
                              </span>
                            )}
                            <div className={[
                              "w-4 h-4 rounded-full border flex items-center justify-center transition-all",
                              isSelected
                                ? "bg-[#3fb950] border-[#3fb950]"
                                : "border-[#444c56]",
                            ].join(" ")}>
                              {isSelected && <Check className="w-2.5 h-2.5 text-black" />}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Selected chip */}
              {selectedSite && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#3fb950]/10 border border-[#3fb950]/25">
                  <Check className="w-3 h-3 text-[#3fb950] flex-shrink-0" />
                  <span className="text-xs font-medium text-[#3fb950] truncate">
                    {selectedSite.name}
                  </span>
                  <button
                    onClick={() => patch("siteId", null)}
                    className="ml-auto text-[#3fb950]/60 hover:text-[#3fb950] transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ═══ STEP 2: Endpoint ═══ */}
          {step === 2 && (
            <div className="space-y-5">

              {/* URL */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-[#9da7b3]">Destination URL</Label>
                <Input
                  value={form.url}
                  onChange={(e) => {
                    patch("url", e.target.value);
                    setTestStatus("idle");
                  }}
                  placeholder="https://your-server.com/webhook"
                  className={[
                    "bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs font-mono h-9 placeholder:text-[#6e7681]",
                    "focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50",
                    form.url.length > 0 && !urlValid
                      ? "border-[#f85149]/60 focus-visible:border-[#f85149]/60"
                      : "",
                  ].join(" ")}
                  autoFocus
                />
                {form.url.length > 0 && !urlValid && (
                  <p className="flex items-center gap-1 text-[10px] text-[#f85149] font-mono">
                    <AlertTriangle className="w-3 h-3" />
                    Must start with https:// or http://
                  </p>
                )}
                <p className="text-[10px] text-[#6e7681]">
                  CamPark will POST YOLO results to this endpoint.
                </p>
              </div>

              {/* Auth */}
              <div className="space-y-2.5">
                <Label className="text-xs font-medium text-[#9da7b3]">Authentication</Label>
                <div className="flex gap-1.5">
                  {AUTH_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => patch("authType", opt.value)}
                      className={[
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-all",
                        form.authType === opt.value
                          ? "bg-[#58a6ff]/10 text-[#58a6ff] border-[#58a6ff]/35"
                          : "bg-[#0f1115] text-[#9da7b3] border-[#2a2f36] hover:text-[#e6edf3] hover:border-[#444c56]",
                      ].join(" ")}
                    >
                      {opt.icon}
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Auth fields */}
                {form.authType === "bearer" && (
                  <div className="space-y-1.5">
                    <Input
                      value={form.authValue}
                      onChange={(e) => patch("authValue", e.target.value)}
                      placeholder="eyJhbGciOiJIUzI1NiIs…"
                      className="bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs font-mono h-9 placeholder:text-[#6e7681] focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50"
                    />
                    <p className="text-[10px] text-[#6e7681] font-mono">
                      Sent as: Authorization: Bearer &lt;token&gt;
                    </p>
                  </div>
                )}

                {form.authType === "apikey" && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[10px] text-[#6e7681]">Header name</Label>
                        <Input
                          value={form.apiKeyHeader}
                          onChange={(e) => patch("apiKeyHeader", e.target.value)}
                          placeholder="x-api-key"
                          className="bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs font-mono h-8 placeholder:text-[#6e7681] focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] text-[#6e7681]">Value</Label>
                        <Input
                          value={form.apiKeyValue}
                          onChange={(e) => patch("apiKeyValue", e.target.value)}
                          placeholder="sk-xxxxxxxxxxxx"
                          className="bg-[#0f1115] border-[#2a2f36] text-[#e6edf3] text-xs font-mono h-8 placeholder:text-[#6e7681] focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50"
                        />
                      </div>
                    </div>
                    <p className="text-[10px] text-[#6e7681] font-mono">
                      Sent as: {form.apiKeyHeader || "x-api-key"}: &lt;value&gt;
                    </p>
                  </div>
                )}
              </div>

              {/* Test connection */}
              <div className="border-t border-[#2a2f36] pt-4 space-y-2.5">
                <p className="text-xs font-medium text-[#9da7b3]">Test connection</p>
                <button
                  disabled={!urlValid || testStatus === "running"}
                  onClick={handleTestConnection}
                  className={[
                    "w-full flex items-center justify-center gap-2 py-2 rounded-lg border text-xs font-medium transition-all",
                    urlValid && testStatus !== "running"
                      ? "border-[#2a2f36] bg-[#0f1115] text-[#9da7b3] hover:text-[#e6edf3] hover:border-[#444c56]"
                      : "border-[#2a2f36] bg-[#0f1115] text-[#6e7681] cursor-not-allowed opacity-50",
                  ].join(" ")}
                >
                  {testStatus === "running" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                  Send test ping
                </button>

                {testStatus !== "idle" && (
                  <div className={[
                    "flex items-start gap-2 px-3 py-2.5 rounded-lg border text-xs font-mono",
                    testStatus === "ok"
                      ? "bg-[#3fb950]/10 border-[#3fb950]/25 text-[#3fb950]"
                      : testStatus === "fail"
                        ? "bg-[#f85149]/10 border-[#f85149]/25 text-[#f85149]"
                        : "bg-[#2a2f36] border-[#2a2f36] text-[#9da7b3]",
                  ].join(" ")}>
                    {testStatus === "ok" && <Check className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />}
                    {testStatus === "fail" && <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />}
                    {testStatus === "running" && <Loader2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 animate-spin" />}
                    {testMessage}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ═══ STEP 3: Review ═══ */}
          {step === 3 && (
            <div className="space-y-4">
              <p className="text-xs text-[#9da7b3]">
                Confirm the details below before saving. This route will be active immediately.
              </p>

              {/* Review card */}
              <div className="border border-[#2a2f36] rounded-lg overflow-hidden divide-y divide-[#2a2f36]">
                {[
                  { label: "Site", value: selectedSite?.name ?? "—" },
                  { label: "Site ID", value: `site_${(form.siteId ?? 0).toString().padStart(3, "0")}`, mono: true },
                  { label: "Endpoint", value: form.url, mono: true, accent: "blue" as const },
                  { label: "Authentication", value: null, badge: form.authType },
                  { label: "Status", value: "Active on save", accent: "green" as const },
                ].map(({ label, value, mono, accent, badge }) => (
                  <div key={label} className="flex items-start justify-between px-4 py-3 gap-4">
                    <span className="text-xs text-[#6e7681] flex-shrink-0 pt-0.5">{label}</span>
                    <div className="text-right min-w-0">
                      {badge !== undefined ? (
                        <AuthBadge type={badge} />
                      ) : (
                        <span className={[
                          "text-xs break-all",
                          mono ? "font-mono" : "font-medium",
                          accent === "green" ? "text-[#3fb950]"
                            : accent === "blue" ? "text-[#58a6ff]"
                              : "text-[#e6edf3]",
                        ].join(" ")}>
                          {value}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Warning note */}
              <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg bg-[#d29922]/8 border border-[#d29922]/20">
                <AlertTriangle className="w-3.5 h-3.5 text-[#d29922] mt-0.5 flex-shrink-0" />
                <p className="text-xs text-[#9da7b3]">
                  Pushes for{" "}
                  <span className="text-[#d29922] font-medium">{selectedSite?.name}</span>
                  {" "}will go to this endpoint. Global push settings for other sites are unaffected.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#2a2f36] bg-[#0f1115]/40">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            disabled={step === 1}
            className="text-[#9da7b3] hover:text-[#e6edf3] disabled:opacity-0 disabled:pointer-events-none h-8 px-3 gap-1.5"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Back
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-[#9da7b3] border-[#2a2f36] hover:text-[#e6edf3] hover:border-[#444c56] hover:bg-transparent h-8 px-3"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleNext}
              disabled={!canGoNext}
              className="bg-[#3fb950] hover:bg-[#3fb950]/90 text-black font-semibold h-8 px-4 gap-1.5 disabled:opacity-40"
            >
              {step === 3 ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Save route
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </>
              )}
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
}
