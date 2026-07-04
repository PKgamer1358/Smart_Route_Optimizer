# Smart Route Optimizer — Website Design Prompt

## Project Overview

Design and build the **complete frontend UI** for **Smart Route Optimizer**, a DAA (Design and Analysis of Algorithms) project that visualizes Dijkstra's shortest-path algorithm on a real Bengaluru road network. The app must balance the rigor of a technical demonstration with the usability of a real navigation tool.

**Existing stack (do not replace):**
- React 19 + TypeScript + Vite
- Leaflet + react-leaflet (OpenStreetMap tiles)
- Nominatim geocoding API
- OSRM routing API (to be replaced by Flask/Dijkstra backend in Phase 7)

---

## Visual Identity

### Aesthetic Direction

Dark-mode first. The palette should evoke the feel of a live traffic control dashboard — deep navy/charcoal backgrounds, neon-cyan or electric-blue route lines on the map, amber/orange for traffic warnings, and red for road closures. Think "mission control room meets Google Maps night mode."

**Not** a generic purple-gradient SaaS landing page. Every design decision must feel purposeful for a routing/navigation context.

### Color Palette

| Role              | Hex       | Usage                                      |
|-------------------|-----------|--------------------------------------------|
| Background        | `#0d1117` | App shell, panels                          |
| Surface           | `#161b22`  | Cards, sidebars, modals                    |
| Border            | `#30363d`  | Panel edges, dividers                      |
| Primary accent    | `#00d4ff`  | Route polyline, active buttons, highlights |
| Secondary accent  | `#7c3aed`  | Graph node markers, Dijkstra step overlays |
| Warning           | `#f59e0b`  | Moderate/high traffic indicators           |
| Danger            | `#ef4444`  | Road closures, severe traffic              |
| Success           | `#22c55e`  | Low traffic, optimal route found           |
| Text primary      | `#e6edf3`  | Headings, labels                           |
| Text muted        | `#8b949e`  | Secondary info, captions                   |

### Typography

- **Display / Headings:** `Space Grotesk` (Google Fonts) — technical, modern, slightly geometric. Used for the app title and section headings.
- **Body / Labels:** `Inter` — neutral, highly legible at small sizes. Used for inputs, buttons, route info.
- **Monospace / Data:** `JetBrains Mono` — for cost values, coordinates, algorithm step counters.

### Signature Element

The **animated Dijkstra visualization overlay**: when a route is being calculated, display a brief graph traversal animation on the map — nodes pulse outward from the source in wave-like concentric rings of `#7c3aed`, with visited edges drawing in real time before the final optimal route snaps to `#00d4ff`. This is the one moment that makes it unmistakably a DAA project, not just a navigation app.

---

## Layout Architecture

The app is a **full-viewport single-page application** with no scrolling. All UI lives in panels that overlay or sit alongside the map.

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER BAR  [logo + title]              [algo stats badge]      │
├────────────────┬────────────────────────────────────────────────┤
│                │                                                 │
│  LEFT SIDEBAR  │             MAP CANVAS (full viewport)          │
│  (340px wide)  │                                                 │
│                │   ┌──────────────────────────────────────────┐ │
│  Search Panel  │   │  Leaflet OSM tiles                       │ │
│  ──────────── │   │  Route polyline (cyan)                   │ │
│  Node Picker   │   │  Node markers (purple)                   │ │
│  ──────────── │   │  Traffic overlays (amber/red)            │ │
│  Route Info    │   │                                          │ │
│  ──────────── │   └──────────────────────────────────────────┘ │
│  Traffic Ctrl  │                                                 │
│  ──────────── │                                                 │
│  Road Closure  │   ┌─────────────────────┐                      │
│                │   │  ALGO STEP PANEL    │ (bottom-right float) │
│                │   │  (collapsible)      │                      │
│                │   └─────────────────────┘                      │
└────────────────┴────────────────────────────────────────────────┘
```

---

## Component Specifications

### 1. Header Bar

- **Height:** 56px, `background: #161b22`, bottom border `#30363d`
- **Left:** App icon (graph/node SVG) + `Space Grotesk` title "Smart Route Optimizer" in `#e6edf3`
- **Right:** Live algorithm stats badge — shows `O((V+E) log V)` complexity tag in a monospace pill, and a small indicator showing "Dijkstra Ready" / "Computing..." / "Route Found" with matching status colors
- No navigation links — this is a single-view tool

### 2. Left Sidebar

Fixed width 340px, `background: #161b22`, right border `1px solid #30363d`, full height, scrollable internally.

#### 2a. Search Panel

```
┌──────────────────────────────────────┐
│  ROUTE PLANNER                        │
│                                       │
│  [⦿ dropdown] Origin node             │
│  [▾ dropdown] Destination node        │
│                                       │
│  OR free-text geocode input           │
│  (Nominatim fallback)                 │
│                                       │
│  [ Find Shortest Path  ▶ ]            │
│  [ 📍 Use My Location    ]            │
└──────────────────────────────────────┘
```

- Origin and destination should be **both** a free-text input (Nominatim) **and** a dropdown of the 10 graph nodes (Electronic City, Silk Board, HSR Layout, Koramangala, MG Road, Indiranagar, Marathahalli, Whitefield, Hebbal, Yelahanka)
- If a graph node is selected, route is computed via Flask/Dijkstra; if a free-text address is entered, fall back to OSRM
- Primary CTA button: full-width, `background: #00d4ff`, `color: #0d1117`, bold, 44px height, rounded-md

#### 2b. Route Info Card

Shown after a route is found. Display:
- **Route path:** node names as a horizontal breadcrumb chain with `→` arrows
- **Total cost:** monospace number in `#00d4ff`, labeled "Graph Cost"
- **Distance:** in km
- **Est. duration:** in minutes
- **Algorithm used:** "Dijkstra's Shortest Path" tag

#### 2c. Traffic Control Panel

Collapsible accordion section titled "Traffic Manager."

Inside:
- Two dropdowns: "From Node" → "To Node" (select any of the 10 graph edges)
- A segmented control / button group for traffic level: `Low` | `Moderate` | `High` | `Severe` — color-coded green → amber → orange → red
- `Apply Traffic Penalty` button
- A table showing current active penalties:

| Road Segment | Traffic Level | Penalty |
|---|---|---|
| Silk Board → HSR | High | +10 |

#### 2d. Road Closure Panel

Collapsible accordion. Toggle individual road segments on/off with a switch. Closed roads appear in red on the map. "Recalculate Route" button re-runs Dijkstra avoiding closed edges.

---

### 3. Map Canvas

Full viewport behind the sidebar. Key visual layers:

- **OSM tiles** (dark variant preferred — use `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png` for dark mode tiles)
- **Graph node markers:** Custom circular SVG markers, `#7c3aed` fill, white label, showing node name on hover tooltip
- **Route polyline:** `#00d4ff`, weight 5, opacity 0.9, with animated dasharray flow effect (CSS animation on stroke-dashoffset to show movement direction)
- **Traffic overlays:** Edge segments colored amber or red when traffic penalties are active
- **Closed road overlays:** Dashed red lines on closed segments

### 4. Algorithm Step Panel (Bottom-Right Float)

A collapsible floating card, `280px × auto`, `background: #161b22 with 90% opacity`, `border: 1px solid #30363d`, `border-radius: 12px`.

Shows the **Dijkstra execution trace** in real time:
```
Step 3 / 7
Visiting: Silk Board
Relaxing edge → HSR Layout
  New cost: 8 (was ∞)
Relaxing edge → Koramangala
  New cost: 12 (was ∞)
─────────────────────────
Priority Queue: [HSR:8, Kora:12, MG:∞]
```

All values in `JetBrains Mono`. Visited nodes highlighted in the trace with `#00d4ff`. Steps auto-advance with a 400ms delay so the traversal is visible.

Toggle button to collapse/expand. A "Replay" button replays the animation.

---

## Interaction States

| State | UI Behavior |
|---|---|
| Idle | Map centered on Bengaluru (12.9716, 77.5946), all 10 node markers visible |
| Searching | Sidebar CTA shows spinner + "Computing…", node markers pulse |
| Dijkstra Running | Step panel open and auto-advancing, visited nodes flash purple on map |
| Route Found | Polyline animates onto map, route info card populates, step panel shows final path |
| Traffic Updated | Affected edge recolors on map, sidebar table updates, toast notification appears |
| Road Closed | Dashed red line on closed segment, route info disappears prompting recalculate |
| Error | Red toast at top of sidebar: "Could not find a route between these nodes" |

---

## Responsive Behavior

- **Desktop (> 1024px):** Sidebar fixed left, map fills remaining width
- **Tablet (768px–1024px):** Sidebar collapses to icons-only strip; tap an icon to open a floating drawer
- **Mobile (< 768px):** Sidebar slides up from bottom as a bottom sheet; map fills full screen; header collapses to just the icon + stats badge

---

## Animation Guidelines

- Route polyline: CSS `stroke-dashoffset` animation, 1.5s loop, directional flow
- Dijkstra wave: SVG circle expanding from source node, `#7c3aed` → transparent, 600ms per hop
- Node hover: scale(1.15) + glow `box-shadow: 0 0 12px #00d4ff`, 150ms ease
- Panel transitions: `transform: translateX` slide, 200ms ease-out
- Toast notifications: slide in from top-right, auto-dismiss at 3s
- Respect `prefers-reduced-motion`: disable all ambient and step animations, keep only essential state transitions

---

## Key Files to Create / Modify

```
src/
├── App.tsx                         ← Rework layout, add sidebar
├── App.css                         ← Replace with dark theme vars
├── index.css                       ← Keep CSS custom properties
├── components/
│   ├── MapContainer.tsx            ← Add dark tiles, node markers, overlays
│   ├── Sidebar/
│   │   ├── SearchPanel.tsx
│   │   ├── RouteInfoCard.tsx
│   │   ├── TrafficControl.tsx
│   │   └── RoadClosure.tsx
│   ├── AlgoStepPanel.tsx
│   ├── Header.tsx
│   └── ui/
│       ├── NodeDropdown.tsx
│       ├── TrafficLevelToggle.tsx
│       ├── Toast.tsx
│       └── CollapsibleSection.tsx
```

---

## API Integration Points

| Component | Endpoint | Trigger |
|---|---|---|
| SearchPanel | `POST /find-route` | "Find Shortest Path" click |
| TrafficControl | `POST /update-traffic` | "Apply Traffic Penalty" click |
| RoadClosure | `POST /update-traffic` (penalty: 9999) | Toggle switch |
| AlgoStepPanel | Response from `/find-route` (steps array) | After route found |

When the Flask backend is not yet available (Phase 1–6), fall back silently to OSRM for the route polyline. Show a subtle "Demo mode — OSRM fallback" badge in the sidebar.

---

## Copywriting Tone

- Functional and technical: labels are nouns or short verb phrases, never marketing copy
- Button labels: "Find Shortest Path", "Apply Penalty", "Recalculate", "Replay Steps" — not "Go!", "Submit", "OK"
- Error messages are specific: "No path exists between Hebbal and Electronic City with current road closures" — not "Something went wrong"
- Empty states are invitations: "Select two nodes above to run Dijkstra's algorithm"

---

## Deliverable Checklist

- [ ] Dark theme applied globally, CSS variables in `index.css`
- [ ] Sidebar layout with all four accordion sections
- [ ] MapContainer updated to dark OSM tiles
- [ ] All 10 Bengaluru nodes rendered as custom SVG markers
- [ ] Route polyline with flow animation
- [ ] Traffic level segmented control with live map edge recoloring
- [ ] Road closure toggle with dashed red overlay
- [ ] Algorithm step panel with Dijkstra trace display
- [ ] Responsive: sidebar collapses on tablet/mobile
- [ ] Reduced motion respected
- [ ] Toast notification system
- [ ] OSRM fallback with "demo mode" badge
