/**
 * ClientsTab.tsx
 *
 * Analytics view: all registered push clients, their endpoints,
 * success/error rates, health indicators, and pause controls.
 */

import { useState } from "react";
import { Search, Pause, Play } from "lucide-react";
import { Input } from "../../components/ui/input";
import type { PushClient } from "../pushConsoleTypes";

interface ClientsTabProps {
  clients: PushClient[];
  onTogglePause: (id: string) => void;
}

function relativeTime(ms: number | null): string {
  if (ms === null) return "never";
  const diff = Date.now() - ms;
  if (diff < 5000) return "just now";
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  return `${Math.floor(diff / 3600000)}h ago`;
}

function healthColor(client: PushClient): string {
  const total = client.successCount + client.errorCount;
  if (total === 0) return "bg-[#6e7681]";
  const rate = client.errorCount / total;
  if (rate < 0.02) return "bg-[#3fb950]";
  if (rate < 0.1) return "bg-[#d29922]";
  return "bg-[#f85149]";
}

function StatBar({ ok, err }: { ok: number; err: number }) {
  const total = ok + err;
  if (total === 0) return <div className="w-10 h-1 bg-[#2a2f36] rounded-full" />;
  const errPct = Math.max(1, Math.round((err / total) * 100));
  return (
    <div className="w-10 h-1 bg-[#2a2f36] rounded-full overflow-hidden">
      <div
        className="h-full bg-[#f85149] rounded-full"
        style={{ width: `${errPct}%` }}
      />
    </div>
  );
}

export function ClientsTab({ clients, onTogglePause }: ClientsTabProps) {
  const [search, setSearch] = useState("");

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.endpoint.toLowerCase().includes(search.toLowerCase()),
  );

  const totalSuccess = clients.reduce((s, c) => s + c.successCount, 0);
  const totalErrors = clients.reduce((s, c) => s + c.errorCount, 0);
  const totalPushes = totalSuccess + totalErrors;
  const successRate =
    totalPushes > 0 ? ((totalSuccess / totalPushes) * 100).toFixed(1) : "—";

  return (
    <div className="space-y-4">

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Total clients", value: clients.length.toString(), delta: "" },
          { label: "Success rate", value: `${successRate}%`, delta: "last 24h", green: true },
          { label: "Total pushes", value: totalPushes.toLocaleString(), delta: "all time" },
          { label: "Errors today", value: totalErrors.toString(), delta: "", red: totalErrors > 0 },
        ].map(({ label, value, delta, green, red }) => (
          <div key={label} className="bg-[#1c2128] border border-[#2a2f36] rounded-lg p-3">
            <p className="text-[10px] text-[#6e7681] uppercase tracking-wide">{label}</p>
            <p className={[
              "font-mono text-xl font-medium mt-1",
              green ? "text-[#3fb950]" : red ? "text-[#f85149]" : "text-[#e6edf3]",
            ].join(" ")}>
              {value}
            </p>
            {delta && <p className="text-[10px] text-[#6e7681] mt-0.5">{delta}</p>}
          </div>
        ))}
      </div>

      {/* Header + search */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#e6edf3]">Connected clients</h3>
        <div className="relative w-52">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[#6e7681]" />
          <Input
            className="pl-7 h-7 bg-[#1c2128] border-[#2a2f36] text-[#e6edf3] text-xs font-mono placeholder:text-[#6e7681] focus-visible:ring-[#3fb950]/30 focus-visible:border-[#3fb950]/50"
            placeholder="Search endpoint…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="border border-[#2a2f36] rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#2a2f36] bg-[#0f1115]">
              {["Client", "Endpoint", "Proto", "Auth", "Success / Errors", "Last push", ""].map((h) => (
                <th key={h} className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wide text-[#6e7681]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2a2f36]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#6e7681] font-mono text-xs">
                  No clients match
                </td>
              </tr>
            ) : (
              filtered.map((client) => (
                <tr
                  key={client.id}
                  className={[
                    "transition-colors",
                    client.paused ? "opacity-50" : "hover:bg-[#1c2128]",
                  ].join(" ")}
                >
                  {/* Client */}
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${healthColor(client)}`} />
                      <div>
                        <p className="font-medium text-[#e6edf3]">{client.name}</p>
                        <p className="text-[10px] text-[#6e7681] font-mono">{client.id}</p>
                      </div>
                    </div>
                  </td>

                  {/* Endpoint */}
                  <td className="px-3 py-2.5">
                    <p className="font-mono text-[11px] text-[#9da7b3]">{client.host}</p>
                    <p className="font-mono text-[10px] text-[#6e7681] truncate max-w-[140px]">
                      {client.endpoint.replace(/^https?:\/\/[^/]+/, "")}
                    </p>
                  </td>

                  {/* Proto */}
                  <td className="px-3 py-2.5">
                    <span className={[
                      "font-mono text-[10px] px-1.5 py-0.5 rounded border font-medium",
                      client.proto === "https"
                        ? "bg-[#3fb950]/10 text-[#3fb950] border-[#3fb950]/25"
                        : "bg-[#d29922]/10 text-[#d29922] border-[#d29922]/25",
                    ].join(" ")}>
                      {client.proto.toUpperCase()}
                    </span>
                  </td>

                  {/* Auth */}
                  <td className="px-3 py-2.5">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#58a6ff]/10 text-[#58a6ff] border border-[#58a6ff]/25 capitalize">
                      {client.authType === "none" ? "None" : client.authType === "bearer" ? "Bearer" : "API Key"}
                    </span>
                  </td>

                  {/* Stats */}
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[#3fb950]">
                        {client.successCount.toLocaleString()}
                      </span>
                      <span className="font-mono text-[11px] text-[#f85149]">
                        {client.errorCount}
                      </span>
                    </div>
                    <StatBar ok={client.successCount} err={client.errorCount} />
                  </td>

                  {/* Last seen */}
                  <td className="px-3 py-2.5">
                    <span className="font-mono text-[10px] text-[#6e7681]">
                      {relativeTime(client.lastSeenAt)}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-3 py-2.5">
                    <button
                      onClick={() => onTogglePause(client.id)}
                      className="flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded border border-[#2a2f36] bg-[#0f1115] text-[#6e7681] hover:text-[#e6edf3] hover:border-[#444c56] transition-colors"
                    >
                      {client.paused ? (
                        <><Play className="w-2.5 h-2.5" /> Resume</>
                      ) : (
                        <><Pause className="w-2.5 h-2.5" /> Pause</>
                      )}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
