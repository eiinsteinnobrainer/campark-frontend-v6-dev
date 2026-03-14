import { useState, useEffect } from "react";
import { Trash2, Grid3X3, RefreshCw, Pencil, Loader2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { toast } from "sonner";
import { useOrganization } from "../contexts/OrganizationContext";
import {
  getCameras,
  getZones,
  deleteZone,
  type ApiZone,
  type ApiCamera,
} from "../../lib/api";
import { ZoneEditorCanvas } from "../components/ZoneEditorCanvas";

type View = "list" | "editor";

export function ZonesPage() {
  const { selectedProject, reload: reloadContext } = useOrganization();
  const [cameras, setCameras] = useState<ApiCamera[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [zones, setZones] = useState<ApiZone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [view, setView] = useState<View>("list");

  // Reload cameras whenever the selected project changes
  useEffect(() => {
    if (!selectedProject) { setCameras([]); setSelectedCameraId(""); return; }
    getCameras({ project_id: Number(selectedProject.id) }).then(r => {
      setCameras(r.cameras);
      // Reset to first camera of the new project
      setSelectedCameraId(r.cameras.length > 0 ? r.cameras[0].camera_id : "");
    }).catch(() => {});
  }, [selectedProject?.id]);

  const loadZones = async () => {
    if (!selectedProject) { setZones([]); setIsLoading(false); return; }
    setIsLoading(true);
    try {
      const { zones: raw } = await getZones(Number(selectedProject.id));
      setZones(selectedCameraId ? raw.filter(z => z.camera_id === selectedCameraId) : raw);
    } catch {
      toast.error("Failed to load zones");
      setZones([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadZones(); }, [selectedProject?.id, selectedCameraId]);

  const handleDelete = async (zone: ApiZone) => {
    if (!confirm(`Delete zone "${zone.zone_id}" on camera ${zone.camera_id}?`)) return;
    setDeletingId(`${zone.camera_id}:${zone.zone_id}`);
    try {
      await deleteZone(zone.camera_id, zone.zone_id);
      toast.success(`Zone ${zone.zone_id} deleted`);
      loadZones();
      reloadContext();
    } catch (e: unknown) {
      toast.error(`Delete failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setDeletingId(null);
    }
  };

  const openEditor = (cameraId?: string) => {
    const id = cameraId || selectedCameraId;
    if (id) { setSelectedCameraId(id); setView("editor"); }
  };

  const closeEditor = () => {
    setView("list");
    // Reload zones in case the editor saved changes
    setTimeout(() => { loadZones(); reloadContext(); }, 300);
  };

  const totalZones = zones.length;
  const occupiedZones = zones.filter(z => z.state?.toUpperCase() === "OCCUPIED").length;
  const freeZones = totalZones - occupiedZones;

  const getStateBadge = (state: string) => {
    const upper = state?.toUpperCase();
    if (upper === "FREE") return <Badge variant="outline" className="text-xs border-[#2a2f36] text-[#3fb950]">FREE</Badge>;
    if (upper === "OCCUPIED") return <Badge variant="outline" className="text-xs border-[#2a2f36] text-[#d29922]">OCCUPIED</Badge>;
    return <Badge variant="outline" className="text-xs border-[#2a2f36] text-[#8b949e]">{state ?? "UNKNOWN"}</Badge>;
  };

  // ── Editor View ──
  if (view === "editor") {
    return (
      <ZoneEditorCanvas
        cameraId={selectedCameraId}
        cameras={cameras.map(c => ({ camera_id: c.camera_id, name: c.name ?? null }))}
        onCameraChange={id => { setSelectedCameraId(id); }}
        onClose={closeEditor}
      />
    );
  }

  // ── List View ──
  return (
    <div className="p-6 h-[calc(100vh-48px)] flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between mb-5 shrink-0">
        <div>
          <h1 className="text-xl text-[#e6edf3] mb-1">Zone Management</h1>
          <p className="text-sm text-[#9da7b3]">Configure parking zones and view occupancy across cameras.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline" size="sm" onClick={loadZones}
            className="bg-[#1c2128] border-[#2a2f36] text-[#e6edf3] hover:bg-[#2a2f36] gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
          <Button
            size="sm" onClick={() => openEditor()}
            disabled={!selectedCameraId}
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
          >
            <Pencil className="w-4 h-4" /> Open Editor
          </Button>
        </div>
      </div>

      {/* Camera filter + stats */}
      <div className="flex items-center gap-4 mb-5 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#9da7b3]">Camera:</span>
          <Select value={selectedCameraId} onValueChange={setSelectedCameraId}>
            <SelectTrigger className="bg-[#1c2128] border-[#2a2f36] text-[#e6edf3] h-9 w-[200px]">
              <SelectValue placeholder="Select camera..." />
            </SelectTrigger>
            <SelectContent className="bg-[#161a1f] border-[#2a2f36]">
              {cameras.map(c => (
                <SelectItem key={c.camera_id} value={c.camera_id} className="text-[#e6edf3] focus:bg-[#2a2f36] focus:text-[#e6edf3]">
                  {c.name ?? c.camera_id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-4 ml-auto text-sm">
          <span className="text-[#e6edf3]">{totalZones} zones</span>
          <span className="text-[#3fb950]">{freeZones} free</span>
          <span className="text-[#d29922]">{occupiedZones} occupied</span>
        </div>
      </div>

      {/* Zones table */}
      <div className="flex-1 bg-[#1c2128] border border-[#2a2f36] rounded-lg overflow-auto min-h-0">
        <Table>
          <TableHeader>
            <TableRow className="border-[#2a2f36] hover:bg-transparent">
              <TableHead className="text-[#9da7b3] text-xs uppercase tracking-wider">Zone ID</TableHead>
              <TableHead className="text-[#9da7b3] text-xs uppercase tracking-wider">Camera</TableHead>
              <TableHead className="text-[#9da7b3] text-xs uppercase tracking-wider">State</TableHead>
              <TableHead className="text-[#9da7b3] text-xs uppercase tracking-wider">Capacity</TableHead>
              <TableHead className="text-[#9da7b3] text-xs uppercase tracking-wider">Occupied</TableHead>
              <TableHead className="text-[#9da7b3] text-xs uppercase tracking-wider">Last Change</TableHead>
              <TableHead className="text-[#9da7b3] text-xs uppercase tracking-wider">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12">
                  <Loader2 className="w-5 h-5 animate-spin text-[#9da7b3] mx-auto" />
                </TableCell>
              </TableRow>
            ) : zones.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-14">
                  <Grid3X3 className="w-10 h-10 text-[#2a2f36] mx-auto mb-3" />
                  <div className="text-[#9da7b3] text-sm mb-1">No zones configured</div>
                  <p className="text-xs text-[#8b949e]">
                    {selectedCameraId ? (
                      <button onClick={() => openEditor()} className="text-[#58a6ff] hover:underline">
                        Open the zone editor to draw parking zones
                      </button>
                    ) : "Select a camera to view its zones"}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              zones.map(zone => (
                <TableRow key={`${zone.camera_id}:${zone.zone_id}`} className="border-[#2a2f36] hover:bg-[#161a1f]">
                  <TableCell className="py-3">
                    <span className="font-mono text-sm text-[#58a6ff]">{zone.zone_id}</span>
                  </TableCell>
                  <TableCell className="py-3 text-[#e6edf3] text-sm">{zone.camera_id}</TableCell>
                  <TableCell className="py-3">{getStateBadge(zone.state)}</TableCell>
                  <TableCell className="py-3 text-[#9da7b3] text-sm">{zone.capacity ?? "—"}</TableCell>
                  <TableCell className="py-3 text-[#9da7b3] text-sm">{zone.occupied ?? "—"}</TableCell>
                  <TableCell className="py-3 text-[#9da7b3] text-xs">
                    {zone.last_change ? new Date(zone.last_change).toLocaleString() : "—"}
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost" size="sm"
                        className="h-8 gap-1.5 px-2 text-[#58a6ff] hover:text-white hover:bg-[#2a2f36]"
                        onClick={() => openEditor(zone.camera_id)}
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </Button>
                      <Button
                        variant="ghost" size="sm"
                        disabled={deletingId === `${zone.camera_id}:${zone.zone_id}`}
                        className="h-8 w-8 p-0 text-red-400 hover:text-red-300 hover:bg-[#2a2f36]"
                        onClick={() => handleDelete(zone)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
