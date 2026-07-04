# Bengaluru Smart Route Optimizer — Technical Documentation

The **Bengaluru Smart Route Optimizer** is a graph-theory-driven navigation and benchmarking platform that combines a **React 19 + TypeScript + Vite** frontend with a **Python + Flask** backend. The system operates in two distinct modes: **Multi-Modal Navigation** (utilizing live client-side services and heuristic recommendations) and **DAA Academic Benchmarking** (running server-side algorithms with real-time performance analytics).

---

## 1. System Architecture

The application is structured as a decoupled web application communicating via REST APIs:

```mermaid
graph TD
    subgraph Frontend [React 19 / TS / Vite / Leaflet]
        App[App.tsx Main Controller]
        Sidebar[Sidebar Panel]
        Map[MapContainer Canvas]
        Trace[AlgoStepPanel Overlay]
        RecCard[RouteRecommendationsOverlay]
        Analytics[AnalyticsOverlay]
        
        Recommender[recommender.ts Multi-Criteria Recommender]
        ClientDijkstra[dijkstra.ts Client-side Dijkstra]
        MetroBFS[metroData.ts Client-side BFS]
    end

    subgraph External
        OSRM[OSRM Router API]
        Nominatim[Nominatim Geocoding API]
    end

    subgraph Backend [Python 3 / Flask]
        Flask[app.py API Gateway]
        GraphData[graph_data.py Network Graph]
        Dijkstra[dijkstra.py SSSP Server-side]
        AStar[astar.py Heuristic Routing]
        FW[floyd_warshall.py All-Pairs Pathfinding]
        TrafficSim[traffic_engine.py Background Traffic Simulation]
    end

    %% Communications
    App -->|Autocomplete| Nominatim
    App -->|High-Fidelity Driving/Walk Routes| OSRM
    App -->|Heuristic Rank| Recommender
    App -->|Local Map Trace| ClientDijkstra
    App -->|Metro Path BFS| MetroBFS

    %% Server Calls
    App -->|POST /api/route| Flask
    App -->|POST /api/compare-all| Flask
    App -->|POST /api/recommendations| Flask
    App -->|POST /api/closure/close| Flask
    App -->|POST /api/traffic/update| Flask
    Flask --> Dijkstra
    Flask --> AStar
    Flask --> FW
    Flask --> GraphData
    TrafficSim -->|Periodic Updates| GraphData
```

---

## 2. Core Algorithmic Foundations

The platform benchmarks four distinct pathfinding algorithms across client and server layers.

### 2.1 Dijkstra's Algorithm (Single-Source Shortest Path)
*   **Purpose**: guarantee absolute shortest paths on networks without negative edges.
*   **Time Complexity**: $\mathcal{O}((V + E) \log V)$ using a binary min-heap priority queue.
*   **Usage**:
    1.  **Client-Side (`bengaluru-map/src/lib/dijkstra.ts`)**: Runs on a simplified 25-node Bengaluru landmark graph to populate the step-by-step trace replayed in the `AlgoStepPanel`.
    2.  **Server-Side (`backend/dijkstra.py`)**: Runs on the backend road database to calculate server-routed paths.
*   **Data Structure**: Bidirectional adjacency list using custom binary min-heap implementations.

### 2.2 A* Search Algorithm (Heuristic-Guided)
*   **Purpose**: accelerate pathfinding by guiding search towards the target using an admissible heuristic.
*   **Time Complexity**: $\mathcal{O}(E \log V)$ in practice, depending on heuristic quality.
*   **Heuristic ($h(n)$)**: **Haversine Distance** (crow-flies distance on a spherical earth) between the current node and destination.
    $$h(n) = 2R \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta\text{lat}}{2}\right) + \cos(\text{lat}_1)\cos(\text{lat}_2)\sin^2\left(\frac{\Delta\text{lon}}{2}\right)}\right)$$
    This heuristic is *admissible* (it never overestimates the actual road distance) and *consistent* (satisfies triangle inequality), guaranteeing optimal results.
*   **Equation**: $f(n) = g(n) + h(n)$
    *   $g(n)$: Accumulated cost from start to node $n$.
    *   $h(n)$: Estimated cost from $n$ to destination.

### 2.3 Floyd-Warshall Algorithm (All-Pairs Shortest Path)
*   **Purpose**: precompute and cache shortest paths between all pairs of nodes for instantaneous lookups.
*   **Time Complexity**: $\mathcal{O}(V^3)$ computation, $\mathcal{O}(1)$ query lookup.
*   **Optimization (Cache Mechanism)**: Because $\mathcal{O}(V^3)$ is expensive to calculate on every request, the backend implements a state-version cache (`_cached_version`). The distance matrices are only recomputed if the traffic state or road closures change.

### 2.4 Breadth-First Search (BFS) Transit Routing
*   **Purpose**: traverse the Namma Metro network segment by segment.
*   **Time Complexity**: $\mathcal{O}(V + E)$ where vertices are metro stations.
*   **Usage**: Computes the shortest station-hop path on the subway network and generates a step-by-step visit log.

---

## 3. Dynamic Mode Recommender

Selecting the "best" mode of transport is modeled as a **Multi-Criteria Optimization Problem**. The recommender normalizes and weights three main metrics:

1.  **Travel Time ($T$)**: Normalized against the fastest option.
2.  **Travel Cost ($C$)**: Calculated using standard vehicle models:
    *   **Car**: ₹10.0/km + ₹30 parking.
    *   **Two-Wheeler**: ₹3.5/km + ₹10 parking.
    *   **Metro**: Base fare slabs (₹10 to ₹60 based on distance).
    *   **Walk**: ₹0.
3.  **Comfort Score ($S$)**: A comfort factor from $0$ (tiring) to $1$ (AC/convenient), penalized by distance (walk/bike) or traffic congestion (car).

### Scoring Equation
$$\text{Score} = w_{\text{time}} \cdot T_{\text{norm}} + w_{\text{cost}} \cdot C_{\text{norm}} + w_{\text{comfort}} \cdot (1 - S)$$

$$\text{Where: } w_{\text{time}} = 0.40, \quad w_{\text{cost}} = 0.35, \quad w_{\text{comfort}} = 0.25$$
> [!TIP]
> A lower score indicates a better recommendation. The algorithm greedily selects the mode with the minimum score. Dynamic Programming memoization is used to cache results based on coordinate snaps to minimize overhead.

---

## 4. Traffic & Obstruction Simulation

```
Traffic Multiplier Matrix:
Peak Hour Rush (7-10 AM, 5-8 PM) ──> × 2.3 - 2.6 Multiplier
Mid-Day/Afternoon Traffic ────────> × 1.4 - 1.75 Multiplier
Night-Time / Light ───────────────> × 1.0 (Free Flow)
```

1.  **60+ Live Hotspots**: Maps real Bengaluru congestion sectors (Silk Board, KR Puram, Hebbal, ITPL, etc.) into Leaflet map circles with radius and opacity representing live congestion severity.
2.  **Edge Penalties**: The backend allows adjusting edge weights via `POST /api/traffic/update` which alters the graph values in real-time.
3.  **Road Closures**: Closed roads are assigned a penalty value of `9999` (simulating infinity), forcing Dijkstra and A* to route around them. These closed links are visualized as dashed red polylines on the map.
4.  **Automatic Traffic Engine**: The backend runs a background thread (`traffic_engine.py`) that periodically alters traffic patterns every 15 seconds to simulate real-world traffic fluctuations. The frontend polls for status updates every 5 seconds.

---

## 5. API Reference

| Endpoint | Method | Payload | Description |
| :--- | :--- | :--- | :--- |
| `/api/network` | `GET` | *None* | Retrieves all nodes and edges (with traffic & closure tags). |
| `/api/status` | `GET` | *None* | Polls the current state version string of the graph network. |
| `/api/route` | `POST` | `{ "origin", "destination", "algorithm", "weight_type" }` | Computes path, cost, step logs, and execution analytics. |
| `/api/compare-all` | `POST` | `{ "origin", "destination", "weight_type" }` | Benchmarks Dijkstra, A*, and Floyd-Warshall in parallel. |
| `/api/recommendations` | `POST` | `{ "origin", "destination", "algorithm" }` | Computes four weight strategies: time, distance, traffic, balanced. |
| `/api/closure/close` | `POST` | `{ "source", "destination" }` | Simulates a roadblock by adding a massive weight penalty. |
| `/api/traffic/update` | `POST` | `{ "source", "destination", "level" }` | Manually updates traffic density on a specific roadway. |

---

## 6. Execution Profiles (Analytical Benchmarks)

When running inside the **DAA Academic Mode**, the system returns precise performance telemetry that is displayed inside the `AnalyticsOverlay`:

| Metric | Dijkstra | A* Search | Floyd-Warshall |
| :--- | :--- | :--- | :--- |
| **Search Space** | Explores outward radially | Targeted search cone | All-Pairs (Matrix lookup) |
| **Execution Time** | Moderate ($\sim 1.5$ ms) | Fastest ($\sim 0.6$ ms) | Immediate ($\sim 0.1$ ms - Cached) |
| **Memory Footprint**| Low | Low | High ($\mathcal{O}(V^2)$ storage) |
| **Nodes Explored** | High | Low | $V$ (Returns matched path) |
| **Optimality** | Guaranteed | Guaranteed | Guaranteed |
