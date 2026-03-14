# API Console Utility Functions Reference

## Formatting Functions

### formatSize(bytes: number): string
Format bytes to human-readable size string.

```typescript
formatSize(1024)           // "1.0 KB"
formatSize(1024 * 1024)    // "1.00 MB"
formatSize(512)            // "512 B"
```

### formatTime(ms: number): string
Format milliseconds to human-readable time string.

```typescript
formatTime(500)    // "500ms"
formatTime(1500)   // "1.5s"
formatTime(5000)   // "5.0s"
```

### formatTimestamp(timestamp: number): string
Format Unix timestamp to locale time string.

```typescript
formatTimestamp(Date.now())  // "14:30:45"
```

## JSON Functions

### highlightJson(json: string): string
Syntax highlight JSON string with HTML spans.

```typescript
const highlighted = highlightJson('{"key": "value"}');
// Returns: '<span class="text-[#79c0ff]">"key"</span>: <span class="text-[#a5d6ff]">"value"</span>'
```

### prettyPrintJson(json: string, indent?: number): string
Pretty-print JSON string with indentation.

```typescript
prettyPrintJson('{"a":1,"b":2}')
// Returns: '{\n  "a": 1,\n  "b": 2\n}'

prettyPrintJson('{"a":1}', 4)  // 4-space indent
```

### validateJson(json: string): string
Validate JSON string. Returns error message or empty string.

```typescript
validateJson('{"valid": true}')  // ""
validateJson('{invalid}')        // "Unexpected token i in JSON at position 1"
```

## Status & Color Functions

### statusBadgeClass(status: number | null): string
Get Tailwind color class for HTTP status code.

```typescript
statusBadgeClass(200)  // "text-[#3fb950]"  (green - success)
statusBadgeClass(404)  // "text-[#f85149]"  (red - error)
statusBadgeClass(500)  // "text-[#d29922]"  (orange - server error)
```

### methodColorClass(method: HttpMethod): string
Get HTTP method color class.

```typescript
methodColorClass("GET")     // "text-[#3fb950]"   (green)
methodColorClass("POST")    // "text-[#f8c555]"   (yellow)
methodColorClass("DELETE")  // "text-[#f85149]"   (red)
```

### methodBadgeClass(method: HttpMethod): string
Get HTTP method badge class with border.

```typescript
methodBadgeClass("GET")  // "text-[#3fb950] border-[#3fb950]/30"
```

## URL Functions

### buildResolvedUrl(baseUrl: string, params: KV[]): string
Build URL with query parameters.

```typescript
buildResolvedUrl("https://example.com", [
  { key: "page", value: "1", enabled: true },
  { key: "limit", value: "10", enabled: true },
])
// Returns: "https://example.com?page=1&limit=10"
```

### parseUrl(url: string): { baseUrl: string; params: KV[] }
Parse URL to extract base and query parameters.

```typescript
parseUrl("https://example.com?page=1&limit=10")
// Returns: {
//   baseUrl: "https://example.com",
//   params: [
//     { key: "page", value: "1", enabled: true },
//     { key: "limit", value: "10", enabled: true }
//   ]
// }
```

### validateUrl(url: string): string
Validate URL format. Returns error message or empty string.

```typescript
validateUrl("https://example.com")  // ""
validateUrl("invalid")              // "Invalid URL format"
validateUrl("")                     // "URL is required"
validateUrl("/api/v1/status")       // ""  (internal path is valid)
```

## KV (Key-Value) Functions

### createKV(key?: string, value?: string, enabled?: boolean): KV
Create a new KV pair.

```typescript
createKV()                           // { key: "", value: "", enabled: true }
createKV("Authorization", "Bearer")  // { key: "Authorization", value: "Bearer", enabled: true }
```

### getEnabledKV(rows: KV[]): KV[]
Filter enabled KV pairs.

```typescript
getEnabledKV([
  { key: "a", value: "1", enabled: true },
  { key: "b", value: "2", enabled: false },
])
// Returns: [{ key: "a", value: "1", enabled: true }]
```

### kvToObject(rows: KV[]): Record<string, string>
Convert KV array to object.

```typescript
kvToObject([
  { key: "Content-Type", value: "application/json", enabled: true },
  { key: "Authorization", value: "Bearer token", enabled: true },
])
// Returns: {
//   "Content-Type": "application/json",
//   "Authorization": "Bearer token"
// }
```

### objectToKV(obj: Record<string, string>): KV[]
Convert object to KV array.

```typescript
objectToKV({ "a": "1", "b": "2" })
// Returns: [
//   { key: "a", value: "1", enabled: true },
//   { key: "b", value: "2", enabled: true }
// ]
```

## Request Building Functions

### buildHeaders(headers: KV[], authType: AuthType, authValue: string): Record<string, string>
Build request headers object with auth.

```typescript
buildHeaders(
  [{ key: "Content-Type", value: "application/json", enabled: true }],
  "bearer",
  "token123"
)
// Returns: {
//   "Content-Type": "application/json",
//   "Authorization": "Bearer token123"
// }
```

### generateCurl(config: SendConfig, resolvedUrl: string): string
Generate cURL command from request config.

```typescript
const curl = generateCurl(
  {
    method: "POST",
    url: "https://example.com",
    params: [],
    headers: [{ key: "Content-Type", value: "application/json", enabled: true }],
    authType: "bearer",
    authValue: "token",
    bodyMode: "json",
    bodyText: '{"key": "value"}',
  },
  "https://example.com"
);
// Returns: 'curl -X POST "https://example.com" \\\n     -H "Content-Type: application/json" \\\n     -H "Authorization: Bearer token" \\\n  -d \'{"key": "value"}\''
```

## Site Routing Functions

### resolveRouteTargetUrl(route: SiteRouteRule, presets: DestinationPreset[]): string
Resolve site route target URL.

```typescript
resolveRouteTargetUrl(
  { id: "1", siteId: 1, presetId: "p1", url: "" },
  [{ id: "p1", name: "Prod", url: "https://prod.example.com", authType: "none", authValue: "" }]
)
// Returns: "https://prod.example.com"
```

### validateSiteRoute(route: SiteRouteRule, presets: DestinationPreset[]): string
Validate site route configuration.

```typescript
validateSiteRoute(route, presets)  // "" if valid, error message if invalid
```

## Response Processing Functions

### getPrettyResponseBody(response: ProxyResponse | null): string
Extract pretty-printed response body.

```typescript
const response = {
  body: '{"key":"value"}',
  content_type: "application/json",
  // ... other properties
};
getPrettyResponseBody(response)
// Returns: '{\n  "key": "value"\n}'
```

### isJsonResponse(response: ProxyResponse | null): boolean
Check if response is JSON.

```typescript
isJsonResponse({ content_type: "application/json", ... })  // true
isJsonResponse({ content_type: "text/plain", ... })        // false
```

### getStatusEmoji(status: number | null): string
Get response status emoji.

```typescript
getStatusEmoji(200)  // "✅"
getStatusEmoji(404)  // "⚠️"
getStatusEmoji(500)  // "🔥"
```

## Data Filtering Functions

### getOnlineCameras(cameras: ApiCamera[]): ApiCamera[]
Filter cameras by online status.

```typescript
getOnlineCameras(cameras)  // Returns only cameras with status === "ONLINE"
```

### countCamerasByStatus(cameras: ApiCamera[]): Record<string, number>
Count cameras by status.

```typescript
countCamerasByStatus(cameras)
// Returns: { online: 10, stale: 2, offline: 1 }
```

### countZonesByOccupancy(zones: ApiZone[]): Record<string, number>
Count zones by occupancy.

```typescript
countZonesByOccupancy(zones)
// Returns: { occupied: 5, available: 15, total: 20 }
```

## Validation Functions

### validateSendConfig(config: SendConfig): string
Validate send configuration.

```typescript
validateSendConfig(config)  // "" if valid, error message if invalid
```

### isConfigComplete(config: SendConfig): boolean
Check if config has required fields.

```typescript
isConfigComplete(config)  // true if url is set and not default
```

## Storage Functions

### getFromStorage<T>(key: string, defaultValue: T): T
Safely parse JSON from localStorage.

```typescript
getFromStorage("my_key", [])  // Returns parsed value or []
```

### saveToStorage<T>(key: string, value: T): void
Safely save JSON to localStorage.

```typescript
saveToStorage("my_key", { data: "value" })
```

## Clipboard Functions

### copyToClipboard(text: string): Promise<void>
Copy text to clipboard.

```typescript
await copyToClipboard("text to copy")
```

## Debounce & Throttle Functions

### debounce<T>(fn: T, delay: number): T
Debounce function calls.

```typescript
const debouncedSearch = debounce((query: string) => {
  // Search logic
}, 300);

debouncedSearch("query")  // Waits 300ms before executing
```

### throttle<T>(fn: T, delay: number): T
Throttle function calls.

```typescript
const throttledScroll = throttle(() => {
  // Scroll logic
}, 100);

window.addEventListener("scroll", throttledScroll)  // Max once per 100ms
```

## Common Usage Patterns

### Pattern 1: Build and Send Request
```typescript
const resolvedUrl = buildResolvedUrl(url, params);
const headers = buildHeaders(headerRows, authType, authValue);
const response = await fetch(resolvedUrl, { headers });
```

### Pattern 2: Format Response
```typescript
const prettyBody = getPrettyResponseBody(response);
const isJson = isJsonResponse(response);
const highlighted = isJson ? highlightJson(prettyBody) : prettyBody;
```

### Pattern 3: Validate Input
```typescript
const urlError = validateUrl(url);
const jsonError = validateJson(bodyText);
if (urlError || jsonError) {
  toast.error("Invalid input");
  return;
}
```

### Pattern 4: Save Configuration
```typescript
saveToStorage("config", {
  presets,
  siteRoutes,
  templateOptions,
});

const saved = getFromStorage("config", {});
```
