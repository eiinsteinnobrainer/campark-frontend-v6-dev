# CamPark Push Console — v2 Redesign

Complete redesign of the API Console page, focused on end-user push management.

## Files

```
src/app/pages/PushConsole/
├── PushConsolePage.tsx          ← Top-level page, wire into routes.ts
├── pushConsoleTypes.ts          ← All TypeScript types
├── hooks/
│   ├── usePushScheduler.ts      ← Interval scheduler + session stats
│   └── usePushRoutes.ts         ← Site routes with localStorage persistence
└── components/
    ├── PushTab.tsx              ← What / Where / When + payload preview
    ├── ClientsTab.tsx           ← Client analytics + health
    ├── LogsTab.tsx              ← Live push log feed
    ├── RoutesTab.tsx            ← Site → endpoint routing map
    └── AddRouteModal.tsx        ← 3-step guided modal for adding routes
```

## Integration

### 1. Add the route in `routes.ts`

```ts
import { PushConsolePage } from "./pages/PushConsole/PushConsolePage";

// Inside your project routes:
{ path: "push-console", element: <PushConsolePage /> }
```

### 2. Add a sidebar link in `MotherSidebar.tsx`

```tsx
<NavItem to="push-console" icon={<Radio />} label="Push Console" />
```

### 3. Wire real API data

Replace the `MOCK_*` constants at the top of `PushConsolePage.tsx` with real API calls:

```ts
// Replace mock cameras
const [cameras, setCameras] = useState<ApiCamera[]>([]);
useEffect(() => {
  api.getCameras().then(setCameras);
}, []);

// Replace mock sites
const [sites, setSites] = useState<ApiSite[]>([]);
useEffect(() => {
  api.getSites().then(setSites);
}, []);
```

### 4. Wire the real push dispatch

In `PushConsolePage.tsx`, replace the `buildPushCallback` mock with a real fetch:

```ts
const buildPushCallback = useCallback(() => {
  return async () => {
    const t0 = Date.now();
    const res = await fetch("/api/push/dispatch", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        scope: config.scope,
        cameraIds: config.selectedCameraIds,
        siteIds: config.selectedSiteIds,
        destination: config.destinationUrl,
        authType: config.authType,
        authValue: config.authValue,
        rawOverride: config.rawJsonOverride,
      }),
    });
    const latencyMs = Date.now() - t0;
    return {
      ok: res.ok,
      status: res.status,
      latencyMs,
      target: config.destinationUrl,
      detail: res.ok ? `${config.selectedCameraIds.length} cameras` : await res.text(),
    };
  };
}, [config]);
```

### 5. Wire the test connection endpoint (AddRouteModal)

In `AddRouteModal.tsx`, replace the `handleTestConnection` mock:

```ts
const handleTestConnection = async () => {
  setTestStatus("running");
  const res = await fetch("/api/routes/test", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: form.url, authType: form.authType, authValue: form.authValue }),
  });
  const data = await res.json();
  setTestStatus(data.ok ? "ok" : "fail");
  setTestMessage(data.ok ? `${data.status} OK · ${data.ms}ms` : data.error);
};
```

## Design system

All colors match `theme.css`:
- Background: `#0f1115` / `#161b22` / `#1c2128`
- Border: `#2a2f36`
- Text primary: `#e6edf3`
- Text secondary: `#9da7b3`
- Green accent: `#3fb950`
- Blue accent: `#58a6ff`
- Amber: `#d29922`
- Red: `#f85149`
- Mono font: JetBrains Mono

All components use your existing shadcn/ui primitives (`Button`, `Input`, `Label`) and Lucide icons.
