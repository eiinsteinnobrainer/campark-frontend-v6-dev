You are a senior frontend engineer and UX designer building a professional developer dashboard.

Build a modern web application interface for a parking monitoring system.

The system receives CCTV snapshots via FTP, processes them with YOLO detection, logs events, and pushes JSON data to client APIs.

The interface must look like a professional developer tool similar to Supabase, Postman, and Google Cloud dashboards.

IMPORTANT DESIGN RULES

The UI must NOT look like an AI generated SaaS template.

Avoid:
- bright neon colors
- glassmorphism
- gradients
- flashy cards
- overly rounded UI

Use a calm dark theme inspired by GitHub and Supabase.

Color palette:

background: #0f1115
surface: #161a1f
panel: #1c2128
border: #2a2f36
text_primary: #e6edf3
text_secondary: #9da7b3
accent: muted green or muted blue

Typography:
Use Inter for UI and JetBrains Mono for logs.

Spacing:
Use an 8px spacing system.

LAYOUT ARCHITECTURE

Use a three layer navigation system.

Top bar:
- project selector
- global search
- system status

Mother Sidebar:
- icon only navigation
- overlays on top of the page
- expands on hover
- does not shift the layout

Child Sidebar:
- appears when clicking a section
- contains detailed navigation for that section
- static panel

Main Content:
- responsive
- supports large monitors

Optional Right Panel:
- for log viewers or details

PAGES

1 Dashboard
Display overall system health.

Include:

- snapshot rate
- disk usage
- network ingestion
- YOLO processing rate
- device errors
- API push failures
- alerts

2 Projects

User can create multiple projects.

Each project contains its own:
- sites
- cameras
- logs
- metrics
- API clients

Projects are isolated from each other.

3 Sites

Map-based site view.

Each site contains multiple cameras.

Display:

- location map
- camera status
- snapshot statistics

4 Devices

Camera management page.

Allow configuration of:

- FTP snapshot window (time-based)
- enable/disable camera
- snapshot frequency
- device health

Table must support:

- sorting
- filtering
- search
- inline actions

5 Snapshot Metrics

Charts for:

- snapshots per minute
- snapshots per hour
- snapshots per day
- snapshots per month

Additional metrics:

- disk write rate
- network ingestion rate
- YOLO detection rate
- detection latency
- queue backlog

Allow filtering by:

- project
- site
- camera

6 Logs Page

Full system logs viewer.

Features:

- real-time streaming logs
- pause stream
- date selection
- severity filtering
- full text search

Log colors:

INFO = neutral gray
WARN = amber
ERROR = red
SUCCESS = green

Logs should use a monospace font.

7 API Push Console

Inspired by Postman.

Allow user to:

- manage client endpoints
- toggle endpoints on/off
- edit JSON payload
- send manual test requests
- view responses
- view error logs

Layout should include:

- client list
- request editor
- JSON payload editor
- response panel

8 Alerts

System alert center.

Include:

- missing snapshots
- camera offline
- FTP blocked
- disk usage warnings
- API failures

9 Settings

System configuration.

Allow user to configure:

- FTP schedule
- snapshot limits
- API retry policy
- log retention

TECH STACK

Use:

Next.js
TypeScript
TailwindCSS
shadcn/ui
TanStack Table
Recharts
Mapbox

COMPONENT STYLE

Use modular components.

Example:

components/
layout/
dashboard/
log-viewer/
device-table/
api-console/

All tables must support:

- search
- filtering
- pagination
- sorting

All logs must support:

- real-time updates
- scrolling history
- severity colors

The UI must feel like a professional developer monitoring tool, not a consumer SaaS dashboard.