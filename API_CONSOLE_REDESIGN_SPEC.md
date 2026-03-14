# API Console Page - Redesign Specification

## 1. Overview

This document outlines the comprehensive redesign of the API Console page (`ApiConsolePage.tsx`) to improve UX, visual hierarchy, mobile responsiveness, and code maintainability while preserving all existing functionality.

## 2. Current State Analysis

### 2.1 Existing Functionality (Must Preserve)
- **Dual Mode System:** Guided mode (form-based) and Advanced mode (Postman-like)
- **6 Pre-built Templates:** Zone Occupancy, Detection Result, Site Summary, Heartbeat, GET Status, GET Cameras
- **Destination Presets:** localStorage-based preset management
- **Site-based Routing:** Per-site endpoint mapping for scalable dispatch
- **Interval Scheduling:** 30s to 15m intervals with browser-session scheduler
- **Template Options:** Summary, timestamp, online-only filters
- **Import/Export:** Configuration persistence via JSON
- **Request/Response History:** Last 30 requests with status tracking
- **cURL Copy:** One-click cURL command generation
- **JSON Syntax Highlighting:** Color-coded JSON responses
- **Auth Support:** Bearer token and API Key authentication

### 2.2 Current Problems

**Layout Issues:**
- Monolithic 1904-line component
- Complex multi-panel layout (top bar, left sidebar, center panels, right sidebar)
- 40+ useState hooks in single component
- Poor mobile responsiveness (sidebars don't collapse)
- Fixed heights cause overflow issues

**Visual Hierarchy Issues:**
- Too many form fields visible at once (4-column grid)
- Template wizard buried in form
- Dispatch stats panel is small and scrollable
- No clear focus area or progressive disclosure
- Template selection in dropdown instead of prominent cards

**UX Friction Points:**
- Site routing configuration is complex and nested
- Import/export panel hidden behind button
- No clear visual feedback for active selections
- Form field density overwhelming for non-technical users

## 3. Design System Alignment

### 3.1 Color Palette (GitHub-inspired dark theme)
```
Background:     #0f1115 (darkest)
Surface:        #161a1f (sidebar/panels)
Panel:          #1c2128 (cards)
Border:         #2a2f36 (dividers)
Text Primary:   #e6edf3 (main text)
Text Secondary: #9da7b3 (labels)
Text Tertiary:  #6e7681 (hints)
```

### 3.2 Semantic Colors
```
Success:        #3fb950 (GET, online, success)
Warning:        #d29922 (occupied, warnings)
Error:          #f85149 (DELETE, errors)
Info:           #58a6ff (PUT, info)
Accent:         #79c0ff (PATCH, highlights)
Muted:          #a371f7 (secondary accent)
```

### 3.3 Typography
- **UI Font:** Inter (system default)
- **Monospace Font:** JetBrains Mono (code, URLs, JSON)
- **Sizes:** 10px (labels), 11px (small), 12px (body), 14px (headings), 16px (titles)

### 3.4 Spacing System (8px base)
- 1 = 2px, 1.5 = 6px, 2 = 8px, 3 = 12px, 4 = 16px, 6 = 24px

### 3.5 Component Patterns
- **Card:** bg-[#1c2128] border-[#2a2f36] with rounded corners
- **Button:** Outline or solid with consistent padding
- **Input:** bg-[#0f1115] border-[#2a2f36] with focus ring
- **Badge:** Colored text with transparent background
- **Tabs:** Underline indicator on active tab

## 4. New Component Architecture

### 4.1 Component Hierarchy

```
ApiConsolePage (main orchestrator, <400 lines)
├── ApiConsoleHeader (URL bar, method, send button)
├── TemplatePanel (template selection with card grid)
├── GuidedModePanel (form-based request builder)
│   ├── TemplateSelectorSection
│   ├── ScopeSection
│   ├── DestinationSection
│   ├── SchedulerSection
│   ├── SiteRoutingSection (collapsible)
│   └── DispatchStatsSection
├── AdvancedModePanel (Postman-style editor)
│   ├── RequestEditor (body, headers, params, auth tabs)
│   └── ResponsePanel (pretty, raw, headers tabs)
├── HistoryPanel (request history sidebar, drawer on mobile)
├── DestinationPresets (preset management modal)
├── SiteRoutingConfig (site routing configuration modal)
└── TemplateWizard (template guidance panel)
```

### 4.2 Custom Hooks

```
useApiConsoleState.ts
  - Main state management
  - Cameras, zones, method, URL, body, etc.

useScheduler.ts
  - Scheduling logic
  - Start/stop scheduler
  - Next run time calculation

useDestinationPresets.ts
  - Preset CRUD operations
  - localStorage persistence

useSiteRouting.ts
  - Site route management
  - Route resolution logic
```

### 4.3 Utility Functions

```
apiConsoleUtils.ts
  - formatSize(bytes)
  - highlightJson(json)
  - statusBadgeClass(status)
  - buildResolvedUrl(baseUrl, params)
  - buildGuidedConfig(template, data)
  - executeSend(config)

apiConsoleTypes.ts
  - All TypeScript interfaces
  - Type definitions for state
```

## 5. Layout Redesign

### 5.1 Desktop Layout (1024px+)

```
┌─────────────────────────────────────────────────────────────┐
│ Header: [Templates] [Guided|Advanced] [Method] [URL] [Send] │
├──────────────────┬──────────────────────────────────────────┤
│                  │                                          │
│ Templates Panel  │ Main Content Area                        │
│ (Card Grid)      │ ┌────────────────────────────────────┐  │
│                  │ │ Guided/Advanced Mode               │  │
│ - Zone Occ.      │ │ (Form or Request Editor)           │  │
│ - Detection      │ │                                    │  │
│ - Site Summary   │ │ [42% height]                       │  │
│ - Heartbeat      │ └────────────────────────────────────┘  │
│ - GET Status     │ ┌────────────────────────────────────┐  │
│ - GET Cameras    │ │ Response Panel                     │  │
│                  │ │ (Pretty/Raw/Headers tabs)          │  │
│ Live Data Stats  │ │ [flex-1 height]                    │  │
│ - Cameras: 12    │ └────────────────────────────────────┘  │
│ - Zones: 48      │                                          │
│ - Online: 11     │                                          │
│ - Occupied: 24   │                                          │
└──────────────────┴──────────────────────────────────────────┘
```

### 5.2 Mobile Layout (<768px)

```
┌──────────────────────────────────┐
│ Header: [≡] [Guided|Adv] [Send]  │
├──────────────────────────────────┤
│ Main Content Area                │
│ ┌────────────────────────────────┤
│ │ Guided/Advanced Mode           │
│ │ (Full width, stacked)          │
│ └────────────────────────────────┤
│ ┌────────────────────────────────┤
│ │ Response Panel                 │
│ │ (Full width, scrollable)       │
│ └────────────────────────────────┤
│                                  │
│ [Drawer: Templates] [Drawer: Hist]
└──────────────────────────────────┘
```

### 5.3 Responsive Breakpoints

- **sm (640px):** Stack all panels vertically
- **md (768px):** Show templates sidebar, hide history
- **lg (1024px):** Show both sidebars, full layout
- **xl (1280px):** Optimal spacing and sizing

## 6. Guided Mode Redesign

### 6.1 Form Structure (Collapsible Sections)

**Section 1: Template Selection**
- Template card grid (3 columns on desktop, 1 on mobile)
- Show template purpose, tag, and description
- Visual feedback for active template
- Template wizard panel with hints

**Section 2: Scope & Filtering**
- Scope mode selector (Project, All cameras, By site, By camera, Selected zones)
- Conditional fields based on scope
- Zone multi-select with scrollable list

**Section 3: Destination & Auth**
- Destination URL input
- Auth type selector (None, Bearer, API Key)
- Auth value input (password field)
- Preset save/load buttons

**Section 4: Scheduling & Dispatch** (Collapsible)
- Interval selector (30s, 1m, 5m, 15m)
- Dispatch mode (Single, Site-based routing)
- Start/Stop scheduler buttons
- Next run time display

**Section 5: Advanced Options** (Collapsible)
- Include summary checkbox
- Include timestamp checkbox
- Only online cameras checkbox
- Site routing configuration (if dispatch mode = site_routes)

**Section 6: Actions**
- Build payload button
- Test once now button
- Start/Stop interval buttons
- Export/Import config buttons

**Section 7: Results**
- Payload preview (pre-formatted JSON)
- Run summary stats (success/fail counts, last status, timestamps)

### 6.2 Form Field Density

**Before:** 4-column grid with 8+ fields visible
**After:** 
- Grouped sections with clear labels
- Collapsible advanced options
- Progressive disclosure (show more on demand)
- Mobile-optimized single column

## 7. Advanced Mode Redesign

### 7.1 Request Editor Tabs

- **Body Tab:** JSON/Raw/None mode selector, beautify button, error display
- **Headers Tab:** KV table with enable/disable checkboxes
- **Params Tab:** Query parameter KV table
- **Auth Tab:** Auth type selector with value input

### 7.2 Response Display

- **Pretty Tab:** Syntax-highlighted JSON with code folding (future)
- **Raw Tab:** Plain text response
- **Headers Tab:** Table layout with key/value pairs
- **Metadata:** Status code, response time, size, copy button

## 8. Mobile Responsiveness Strategy

### 8.1 Drawer Components

- **Templates Drawer:** Slide-in from left on mobile
- **History Drawer:** Slide-in from right on mobile
- **Modals:** Site routing, destination presets, import/export

### 8.2 Touch-Friendly Adjustments

- Larger tap targets (min 44px)
- Simplified form layouts
- Vertical stacking of panels
- Collapsible sections for content density
- Swipe gestures for drawer navigation

### 8.3 Viewport-Specific Styles

```
sm (640px):  Single column, full-width inputs, drawer sidebars
md (768px):  Two-column layout, templates sidebar visible
lg (1024px): Three-column layout, both sidebars visible
xl (1280px): Optimal spacing, full feature set
```

## 9. Visual Hierarchy Improvements

### 9.1 Typography Scale

- **Page Title:** 20px, bold, primary text
- **Section Headers:** 14px, semibold, primary text
- **Labels:** 12px, regular, secondary text
- **Body Text:** 12px, regular, primary text
- **Small Text:** 11px, regular, tertiary text
- **Monospace:** 11px, JetBrains Mono for code

### 9.2 Spacing & Alignment

- **Sections:** 24px (3 units) vertical spacing
- **Fields:** 16px (2 units) vertical spacing
- **Inline Elements:** 8px (1 unit) horizontal spacing
- **Padding:** 16px (2 units) for cards and panels
- **Borders:** 1px solid #2a2f36

### 9.3 Color Usage

- **Primary Actions:** Emerald green (#3fb950)
- **Secondary Actions:** Outline style
- **Destructive Actions:** Red (#f85149)
- **Status Indicators:** Method-specific colors
- **Disabled State:** Reduced opacity (50%)

## 10. State Management Strategy

### 10.1 State Organization

**Request State:**
- method, url, params, headers, authType, authValue
- bodyMode, bodyText, jsonError

**Response State:**
- response, resTab, isSending

**Guided Mode State:**
- mode, scopeMode, selectedSiteId, selectedCameraId, selectedZoneIds
- templateOptions, dispatchMode, scheduleMs, scheduleRunning, nextRunAt

**Data State:**
- cameras, zones, loadingData

**UI State:**
- showTemplates, activeTemplate, history, resTab, reqTab

**Persistence State:**
- presets, siteRoutes (localStorage)
- dispatchStats, guidedPreview

### 10.2 Custom Hooks

Each hook manages a specific domain:
- `useApiConsoleState()` - Main request/response state
- `useScheduler()` - Scheduling logic
- `useDestinationPresets()` - Preset CRUD
- `useSiteRouting()` - Route management

## 11. Component Specifications

### 11.1 ApiConsoleHeader

**Props:**
- method, setMethod
- url, setUrl
- onSend, onRefresh
- isSending, loadingData
- mode, setMode
- showTemplates, setShowTemplates

**Features:**
- Method selector dropdown
- URL input with clear button
- Send button with loading state
- Refresh data button
- Mode toggle (Guided/Advanced)
- Templates toggle

### 11.2 TemplatePanel

**Props:**
- templates: Template[]
- activeTemplate: string
- onSelectTemplate: (id: string) => void
- cameras: ApiCamera[]
- zones: ApiZone[]

**Features:**
- Card-based grid layout
- Template name, tag, description
- Live data stats (cameras, zones, online, occupied)
- Responsive grid (1 col mobile, 2 col tablet, 3 col desktop)

### 11.3 GuidedModePanel

**Props:**
- All guided mode state and setters
- cameras, zones
- templates

**Features:**
- Collapsible sections
- Form field grouping
- Progressive disclosure
- Validation and error display
- Action buttons

### 11.4 ResponsePanel

**Props:**
- response: ProxyResponse | null
- resTab: "pretty" | "raw" | "headers"
- setResTab: (tab) => void
- isSending: boolean

**Features:**
- Tab navigation
- Syntax highlighting
- Copy button
- Status/timing metadata
- Responsive scrolling

## 12. Implementation Phases

### Phase 1: Component Extraction (High Impact, Lower Effort)
1. Extract ApiConsoleHeader
2. Extract TemplatePanel
3. Extract ResponsePanel
4. Extract RequestEditor
5. Update main component to use extracted components

### Phase 2: State Management (Medium Impact, Medium Effort)
1. Create custom hooks (useApiConsoleState, useScheduler, etc.)
2. Extract utility functions
3. Create TypeScript types file
4. Refactor main component to use hooks

### Phase 3: Mobile Responsiveness (High Impact, Medium Effort)
1. Implement drawer sidebars for mobile
2. Add responsive grid layouts
3. Adjust form field density
4. Test on multiple screen sizes

### Phase 4: Visual Improvements (Medium Impact, Lower Effort)
1. Improve spacing and typography
2. Enhance template selection with cards
3. Expand dispatch stats visualization
4. Add collapsible sections

### Phase 5: Polish & Testing (Lower Impact, Higher Effort)
1. Add code folding in responses
2. Implement template wizard flow
3. Add run history and analytics
4. Comprehensive testing and bug fixes

## 13. Success Criteria

### Code Quality
- ✅ Main component < 400 lines
- ✅ Sub-components 100-300 lines each
- ✅ Custom hooks for state management
- ✅ TypeScript types for all data structures
- ✅ No inline styles (use Tailwind classes)

### UX Improvements
- ✅ Mobile-responsive layout
- ✅ Clear visual hierarchy
- ✅ Progressive disclosure of advanced options
- ✅ Reduced form field density
- ✅ Better template selection UX

### Functionality
- ✅ All existing features preserved
- ✅ No breaking changes to API
- ✅ Backward compatible with saved configs
- ✅ Improved performance (component memoization)

### Design System Compliance
- ✅ Consistent color usage
- ✅ Proper typography scale
- ✅ Correct spacing system
- ✅ Professional developer tool aesthetic
- ✅ Accessible component patterns

## 14. Migration Path

### 14.1 Backward Compatibility
- localStorage keys remain unchanged
- API endpoints unchanged
- Configuration format unchanged
- All existing presets and routes continue to work

### 14.2 Gradual Rollout
1. Deploy refactored component with feature parity
2. Monitor for regressions
3. Gather user feedback
4. Iterate on UX improvements
5. Add advanced features (code folding, etc.)

## 15. Testing Strategy

### 15.1 Unit Tests
- Custom hooks (useApiConsoleState, useScheduler, etc.)
- Utility functions (formatSize, highlightJson, etc.)
- Component rendering with various props

### 15.2 Integration Tests
- Template selection and application
- Request building and sending
- Response display and formatting
- Preset save/load
- Site routing configuration

### 15.3 E2E Tests
- Full guided mode workflow
- Full advanced mode workflow
- Mobile responsiveness
- Scheduler functionality
- Import/export configuration

### 15.4 Manual Testing
- All browsers (Chrome, Firefox, Safari, Edge)
- All screen sizes (mobile, tablet, desktop)
- All templates and scope modes
- All auth types
- Network error handling

## 16. Performance Considerations

### 16.1 Optimization Strategies
- Memoize components with React.memo
- Use useCallback for event handlers
- Lazy load template wizard
- Virtualize long lists (history, zones)
- Debounce URL input changes

### 16.2 Bundle Size
- Extract components to reduce main file size
- Tree-shake unused utilities
- Lazy load modals and drawers
- Monitor bundle impact

## 17. Accessibility

### 17.1 WCAG Compliance
- Semantic HTML structure
- Proper heading hierarchy
- ARIA labels for interactive elements
- Keyboard navigation support
- Color contrast ratios (4.5:1 minimum)

### 17.2 Keyboard Navigation
- Tab through form fields
- Enter to submit
- Escape to close modals
- Arrow keys for selects
- Ctrl+Enter for quick send

## 18. Documentation

### 18.1 Code Documentation
- JSDoc comments for all functions
- Component prop documentation
- Hook usage examples
- Type definitions with descriptions

### 18.2 User Documentation
- Template purpose and hints
- Scope mode explanations
- Auth type guidance
- Scheduling best practices
- Site routing configuration guide

## 19. Future Enhancements

### 19.1 Short Term
- Code folding in JSON responses
- Search/filter in response
- Response size and timing prominently displayed
- Template preview before sending

### 19.2 Medium Term
- Server-side scheduling persistence
- Shared/team-managed presets in DB
- Run history with analytics
- Advanced filtering and search

### 19.3 Long Term
- Visual request builder (no JSON needed)
- Webhook testing and debugging
- Request/response comparison
- Performance profiling
- Integration with external services

## 20. Rollback Plan

If issues arise:
1. Revert to previous commit
2. Identify root cause
3. Fix in feature branch
4. Re-test thoroughly
5. Deploy with monitoring

## 21. Success Metrics

### 21.1 Quantitative
- Page load time < 2s
- Component render time < 100ms
- Bundle size increase < 10%
- Mobile responsiveness score > 90

### 21.2 Qualitative
- User feedback on UX improvements
- Reduced support tickets
- Increased feature adoption
- Positive code review feedback

---

**Document Version:** 1.0
**Last Updated:** 2026-03-15
**Status:** Ready for Implementation
