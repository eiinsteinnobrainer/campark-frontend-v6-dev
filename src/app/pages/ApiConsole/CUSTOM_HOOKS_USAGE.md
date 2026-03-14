# Custom Hooks Usage Guide

## useApiConsoleState Hook

Main state management hook for the API Console page. Manages request, response, and UI state.

### Usage

```typescript
import { useApiConsoleState } from './hooks/useApiConsoleState';

function MyComponent() {
  const {
    method, setMethod,
    url, setUrl,
    params, setParams,
    headers, setHeaders,
    authType, setAuthType,
    authValue, setAuthValue,
    bodyMode, setBodyMode,
    bodyText, setBodyText,
    jsonError, setJsonError,
    reqTab, setReqTab,
    response, setResponse,
    resTab, setResTab,
    isSending, setIsSending,
    mode, setMode,
    showTemplates, setShowTemplates,
    activeTemplate, setActiveTemplate,
    history, setHistory,
    resetRequest,
    resetResponse,
    addToHistory,
    clearHistory,
  } = useApiConsoleState();

  return (
    <div>
      <input value={url} onChange={(e) => setUrl(e.target.value)} />
      <button onClick={resetRequest}>Reset</button>
    </div>
  );
}
```

### State Properties

#### Request State
- `method`: HTTP method (GET, POST, PUT, PATCH, DELETE, HEAD)
- `url`: Request URL
- `params`: Array of query parameters (KV pairs)
- `headers`: Array of headers (KV pairs)
- `authType`: Authentication type (none, bearer, apikey)
- `authValue`: Authentication value (token or API key)
- `bodyMode`: Body mode (json, raw, none)
- `bodyText`: Request body text
- `jsonError`: JSON validation error message
- `reqTab`: Active request tab (body, headers, params, auth)

#### Response State
- `response`: ProxyResponse object or null
- `resTab`: Active response tab (pretty, raw, headers)
- `isSending`: Whether request is being sent

#### UI State
- `mode`: Console mode (guided, advanced)
- `showTemplates`: Whether to show template panel
- `activeTemplate`: Currently selected template ID
- `history`: Array of request history entries

### Callbacks

- `resetRequest()`: Reset all request state to defaults
- `resetResponse()`: Clear response and reset response tab
- `addToHistory(entry)`: Add entry to request history (max 30)
- `clearHistory()`: Clear all history entries

---

## useScheduler Hook

Manages interval scheduling for automated requests.

### Usage

```typescript
import { useScheduler } from './hooks/useScheduler';

function MyComponent() {
  const {
    scheduleMs,
    setScheduleMs,
    scheduleRunning,
    nextRunAt,
    startScheduler,
    stopScheduler,
  } = useScheduler();

  const handleStart = () => {
    startScheduler(async () => {
      // This function runs at the specified interval
      console.log('Running scheduled task');
    });
  };

  return (
    <div>
      <select value={scheduleMs} onChange={(e) => setScheduleMs(parseInt(e.target.value))}>
        <option value="30000">30 seconds</option>
        <option value="60000">1 minute</option>
        <option value="300000">5 minutes</option>
        <option value="900000">15 minutes</option>
      </select>
      <button onClick={handleStart}>Start</button>
      <button onClick={stopScheduler}>Stop</button>
      {scheduleRunning && <p>Running... Next run in {Math.ceil((nextRunAt - Date.now()) / 1000)}s</p>}
    </div>
  );
}
```

### Properties

- `scheduleMs`: Interval in milliseconds (default: 30000)
- `setScheduleMs(ms)`: Set interval
- `scheduleRunning`: Whether scheduler is running
- `nextRunAt`: Timestamp of next scheduled run
- `startScheduler(callback)`: Start scheduler with callback function
- `stopScheduler()`: Stop scheduler

### Features

- Prevents overlapping executions
- Automatic cleanup on unmount
- Configurable intervals (30s, 1m, 5m, 15m)
- Next run time tracking

---

## useDestinationPresets Hook

Manages destination presets with localStorage persistence.

### Usage

```typescript
import { useDestinationPresets } from './hooks/useDestinationPresets';

function MyComponent() {
  const {
    presets,
    addPreset,
    updatePreset,
    deletePreset,
    getPreset,
  } = useDestinationPresets();

  const handleAdd = () => {
    addPreset({
      id: crypto.randomUUID(),
      name: 'Production',
      url: 'https://webhook.example.com',
      authType: 'bearer',
      authValue: 'token123',
    });
  };

  return (
    <div>
      <button onClick={handleAdd}>Add Preset</button>
      {presets.map((p) => (
        <div key={p.id}>
          <span>{p.name}</span>
          <button onClick={() => deletePreset(p.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
```

### Methods

- `presets`: Array of DestinationPreset objects
- `addPreset(preset)`: Add new preset (max 30)
- `updatePreset(id, partial)`: Update preset properties
- `deletePreset(id)`: Delete preset by ID
- `getPreset(id)`: Get preset by ID

### Features

- localStorage persistence (key: `campark_api_console_destination_presets_v1`)
- Max 30 presets limit
- Automatic cleanup on unmount
- Type-safe operations

---

## useSiteRouting Hook

Manages site-based routing rules with localStorage persistence.

### Usage

```typescript
import { useSiteRouting } from './hooks/useSiteRouting';

function MyComponent() {
  const {
    siteRoutes,
    addRoute,
    deleteRoute,
    updateRoute,
    getRoute,
    resolveRouteUrl,
  } = useSiteRouting();

  const handleAddRoute = () => {
    addRoute({
      id: crypto.randomUUID(),
      siteId: 1,
      presetId: 'preset-123',
      url: 'https://site1.example.com/webhook',
    });
  };

  return (
    <div>
      <button onClick={handleAddRoute}>Add Route</button>
      {siteRoutes.map((r) => (
        <div key={r.id}>
          <span>Site {r.siteId} → {r.url}</span>
          <button onClick={() => deleteRoute(r.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
```

### Methods

- `siteRoutes`: Array of SiteRouteRule objects
- `addRoute(rule)`: Add new routing rule
- `deleteRoute(id)`: Delete route by ID
- `updateRoute(id, partial)`: Update route properties
- `getRoute(siteId)`: Get route for specific site
- `resolveRouteUrl(rule, presets)`: Resolve target URL from rule

### Features

- localStorage persistence (key: `campark_api_console_site_routes_v1`)
- Per-site routing configuration
- URL resolution from presets
- Type-safe operations

---

## Best Practices

### 1. Use Hooks at Component Level
```typescript
// ✅ Good
function MyComponent() {
  const state = useApiConsoleState();
  return <div>{state.url}</div>;
}

// ❌ Bad
const state = useApiConsoleState(); // Outside component
function MyComponent() {
  return <div>{state.url}</div>;
}
```

### 2. Combine Hooks for Complex State
```typescript
// ✅ Good
function ApiConsole() {
  const consoleState = useApiConsoleState();
  const scheduler = useScheduler();
  const presets = useDestinationPresets();
  // Use all three together
}
```

### 3. Handle Cleanup
```typescript
// ✅ Good
useEffect(() => {
  return () => {
    stopScheduler(); // Cleanup on unmount
  };
}, [stopScheduler]);
```

### 4. Memoize Callbacks
```typescript
// ✅ Good
const handleSend = useCallback(async () => {
  // Send logic
}, [method, url, params, headers]);
```

---

## Common Patterns

### Pattern 1: Reset on Template Change
```typescript
const { activeTemplate, setActiveTemplate } = useApiConsoleState();

useEffect(() => {
  if (activeTemplate) {
    resetRequest();
    applyTemplate(activeTemplate);
  }
}, [activeTemplate]);
```

### Pattern 2: Auto-save to Presets
```typescript
const { presets, addPreset } = useDestinationPresets();

const saveAsPreset = (name: string) => {
  addPreset({
    id: crypto.randomUUID(),
    name,
    url: consoleState.url,
    authType: consoleState.authType,
    authValue: consoleState.authValue,
  });
};
```

### Pattern 3: Scheduled Dispatch
```typescript
const { startScheduler, scheduleMs } = useScheduler();

const startDispatch = () => {
  startScheduler(async () => {
    await executeSend(config);
  });
};
```

### Pattern 4: Site-based Routing
```typescript
const { siteRoutes } = useSiteRouting();

const getRouteForSite = (siteId: number) => {
  return siteRoutes.find(r => r.siteId === siteId);
};
```
