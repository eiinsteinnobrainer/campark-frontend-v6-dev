/**
 * RoutesTab.tsx
 *
 * Per-site endpoint routing map.
 * Shows all configured site → endpoint routes with health status.
 * "+ Add route" opens the AddRouteModal.
 */

import { useState } from "react";
import { Plus, Trash2, Info } from "lucide-react";
import { Button } from "../../components/ui/button";
import { AddRouteModal } from "./AddRouteModal";
import type { SiteRoute } from "../pushConsoleTypes";
import type { SiteOption } from "../ApiConsole/apiConsoleTypes";
import type { SiteRouteRule } from "../ApiConsole/apiConsoleTypes";

interface RoutesTabProps {
  routes: SiteRoute[];
  siteOptions: SiteOption[];
  existingRules: SiteRouteRule[];
  onAddRoute: (route: SiteRoute) => void;
  onRemoveRoute: (id: string) => void;
}

function HealthDot({ status }: { status: SiteRoute["status"] }) {
  const map = {
    active: "bg-[#3fb950]",
    degraded: "bg-[#d29922]",
    failing: "bg-[#f85149]",
  };
  return <span className={`w-2 h-2 rounded-full flex-shrink-0 ${map[status]}`} />;
}

function HealthLabel({ status }: { status: SiteRoute["status"] }) {
  const map = {
    active: "text-[#3fb950]",
    degraded: "text-[#d29922]",
    failing: "text-[#f85149]",
  };
  return (
    <span className={`font-mono text-[11px] font-medium capitalize ${map[status]}`}>
      {status}
    </span>
  );
}

export function RoutesTab({
  routes,
  siteOptions,
  existingRules,
  onAddRoute,
  onRemoveRoute,
}: RoutesTabProps) {
  const [showModal, setShowModal] = useState(false);

  // Adapter: convert AddRouteModal's SiteRouteRule → our SiteRoute
  const handleAdd = (rule: SiteRouteRule) => {
    const site = siteOptions.find((s) => s.id === rule.siteId);
    const newRoute: SiteRoute = {
      id: rule.id,
      siteId: rule.siteId,
      siteName: site?.name ?? `Site ${rule.siteId}`,
      cameraCount: 0, // populate from real API
      url: rule.url,
      authType: "bearer", // AddRouteModal passes authType via rule extension if needed
      authValue: "",
      status: "active",
    };
    onAddRoute(newRoute);
  };

  return (
    <div className="space-y-4">

      {/* Info note */}
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-lg bg-[#58a6ff]/8 border border-[#58a6ff]/20">
        <Info className="w-3.5 h-3.5 text-[#58a6ff] mt-0.5 flex-shrink-0" />
        <p className="text-xs text-[#9da7b3]">
          <span className="text-[#58a6ff] font-medium">What are routes?</span>
          {" "}Map each site to its own destination endpoint. When you push "by site",
          each site's data goes to its configured URL — no manual routing needed.
        </p>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#e6edf3]">
          Site → endpoint map
          <span className="ml-2 font-mono text-[11px] text-[#6e7681] font-normal">
            {routes.length} route{routes.length !== 1 ? "s" : ""}
          </span>
        </h3>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowModal(true)}
          className="h-8 text-xs text-[#9da7b3] border-[#2a2f36] hover:text-[#3fb950] hover:border-[#3fb950]/50 hover:bg-[#3fb950]/5 gap-1.5"
        >
          <Plus className="w-3 h-3" />
          Add route
        </Button>
      </div>

      {/* Table */}
      <div className="border border-[#2a2f36] rounded-lg overflow-hidden">
        {routes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-[#6e7681]">
            <div className="w-10 h-10 rounded-lg bg-[#1c2128] border border-[#2a2f36] flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <div className="text-center">
              <p className="text-sm text-[#9da7b3] font-medium">No routes yet</p>
              <p className="text-xs text-[#6e7681] mt-1">
                Add a route to map a site to its push destination
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setShowModal(true)}
              className="bg-[#3fb950] hover:bg-[#3fb950]/90 text-black font-semibold h-8 text-xs gap-1.5"
            >
              <Plus className="w-3 h-3" />
              Add first route
            </Button>
          </div>
        ) : (
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#2a2f36] bg-[#0f1115]">
                {["Site", "Destination endpoint", "Auth", "Status", ""].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2 text-left text-[10px] font-semibold uppercase tracking-wide text-[#6e7681]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a2f36]">
              {routes.map((route) => (
                <tr key={route.id} className="hover:bg-[#1c2128] transition-colors">
                  {/* Site */}
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#e6edf3]">{route.siteName}</p>
                    <p className="font-mono text-[10px] text-[#6e7681]">
                      site_{route.siteId.toString().padStart(3, "0")}
                      {route.cameraCount > 0 && ` · ${route.cameraCount} cameras`}
                    </p>
                  </td>

                  {/* Endpoint */}
                  <td className="px-4 py-3">
                    <p className="font-mono text-[11px] text-[#9da7b3] truncate max-w-[200px]">
                      {route.url}
                    </p>
                  </td>

                  {/* Auth */}
                  <td className="px-4 py-3">
                    <span className={[
                      "font-mono text-[10px] px-1.5 py-0.5 rounded border capitalize",
                      route.authType === "none"
                        ? "text-[#6e7681] border-[#2a2f36] bg-transparent"
                        : "bg-[#58a6ff]/10 text-[#58a6ff] border-[#58a6ff]/25",
                    ].join(" ")}>
                      {route.authType === "bearer" ? "Bearer" : route.authType === "apikey" ? "API Key" : "None"}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <HealthDot status={route.status} />
                      <HealthLabel status={route.status} />
                    </div>
                  </td>

                  {/* Delete */}
                  <td className="px-4 py-3">
                    <button
                      onClick={() => onRemoveRoute(route.id)}
                      className="flex items-center gap-1 font-mono text-[10px] px-2 py-1 rounded border border-[#2a2f36] text-[#6e7681] hover:text-[#f85149] hover:border-[#f85149]/40 hover:bg-[#f85149]/5 transition-all"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Route Modal */}
      <AddRouteModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onAdd={handleAdd}
        sites={siteOptions}
        existingRoutes={existingRules}
      />
    </div>
  );
}
