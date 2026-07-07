# Bengaluru Smart Route Optimizer: Complete Project Explanation

The **Bengaluru Smart Route Optimizer** is a full-stack, graph-theory-driven navigation and benchmarking platform. It is designed not only to act as a functional map routing tool but also as an interactive educational environment to benchmark and visualize core computer science pathfinding algorithms against a simulated real-world dynamic traffic model.

## 1. System Architecture

The application is decoupled into a backend routing engine and a dynamic frontend UI.

- **Frontend:** Built with **React 19**, **TypeScript**, and **Vite**. It utilizes `react-leaflet` to render interactive geographical maps. The frontend handles user inputs, displays dynamic route recommendations, visualizes algorithm trace steps in real-time, and provides benchmarking analytics overlays.
- **Backend:** Built with **Python 3** and **Flask**. It maintains the in-memory road network graph, executes the heavy pathfinding algorithms (Dijkstra, A*, Floyd-Warshall), and runs a background thread simulating dynamic traffic fluctuations.
- **APIs:** The frontend communicates with the backend via REST APIs (e.g., `/api/route`, `/api/compare-all`, `/api/traffic/update`). It also makes external calls to *Nominatim* for geocoding (search autocomplete).

---

## 2. Core Pathfinding Algorithms

The platform benchmarks several pathfinding algorithms on the server-side, alongside one on the client-side for transit.

1. **Dijkstra's Algorithm:**
   - **Purpose:** Guarantees the absolute shortest path on networks with non-negative edge weights. It expands radially from the start node.
   - **Usage:** Used as the baseline for accuracy. The implementation captures step-by-step priority queue states and edge relaxations for visual playback on the frontend.
   
2. **A* (A-Star) Search Algorithm:**
   - **Purpose:** An informed search algorithm that uses a heuristic to aggressively prune the search space, finding the optimal path much faster than Dijkstra.
   - **Heuristic:** Utilizes the **Haversine Distance** (straight-line geographic distance on the globe). Since the straight-line distance is always less than or equal to the road distance, the heuristic remains *admissible*, guaranteeing optimal results.
   
3. **Floyd-Warshall Algorithm:**
   - **Purpose:** An All-Pairs Shortest Path (APSP) algorithm using Dynamic Programming to find the shortest path between *every* pair of nodes simultaneously.
   - **Optimization:** Due to its heavy $\mathcal{O}(V^3)$ computation time, it is precomputed and its distance/next-hop matrices are cached on the server. Lookups are instant $\mathcal{O}(1)$. If traffic changes, the cache is invalidated and rebuilt in the background.

4. **Breadth-First Search (BFS):**
   - **Purpose:** Used specifically for the client-side Namma Metro network. Since hopping between adjacent stations carries a uniform cost (unweighted edges), a simple FIFO-queue BFS provides the fastest way to find a route with the fewest transfers.

---

## 3. Dynamic Mode Recommender (Multi-Criteria Scoring)

Instead of solely providing the mathematically shortest path, the system employs a **Multi-Criteria Weighted Scoring** algorithm (Greedy Best-First) to recommend the most practical transport mode (Car, Bike, Metro, Walk).

- **The Formula:** `score = w_time * t_norm + w_cost * c_norm + w_comfort * (1 - comfort_norm)`
  *(Weights used: Time=40%, Cost=35%, Comfort=25%)*
- **Mechanism:** The algorithm normalizes travel times and financial costs (fuel/parking/fares) into a `[0,1]` scale. It penalizes modes based on distance (e.g., walking 15km) and current traffic levels (e.g., driving in severe gridlock). 
- **Optimization:** Dynamic Programming (DP) memoization is used to cache recommendations for identical coordinate pairs to prevent redundant heavy calculations.

---

## 4. Live Traffic Simulation Engine

To simulate the chaotic nature of Bengaluru traffic, the backend runs a dedicated background simulation thread (`backend/services/traffic_engine.py`).

- **The Tick:** Every 15 seconds, the simulator selects roughly **25%** of all road segments at random.
- **Randomization:** It assigns new traffic levels based on a weighted probability:
  - `LOW` (1.0x penalty) — 50% chance
  - `MEDIUM` (1.3x penalty) — 30% chance
  - `HIGH` (1.7x penalty) — 15% chance
  - `SEVERE` (2.5x penalty) — 5% chance
- **System Impact:** Whenever traffic changes or a user manually closes a road via the UI, a global `STATE_VERSION` integer increments. This invalidates the Floyd-Warshall cache. Algorithms dynamically read the `base_time * traffic_multiplier` weight, allowing them to organically route around suddenly congested arteries.

---

## 5. Core Data Structures Used

The performance of these algorithms relies heavily on optimized data structures:

- **Adjacency Dictionaries (Graphs):** `{ node: { neighbor: weight } }` is used to represent the sparse road network in memory, providing $\mathcal{O}(1)$ edge lookups.
- **Priority Queues (Min-Heaps):** Python’s `heapq` module is used in Dijkstra and A* to repeatedly fetch the node with the lowest known cost in $\mathcal{O}(\log V)$ time.
- **2D Matrices / Nested Dictionaries:** Used by the Floyd-Warshall algorithm to map the $V \times V$ grid of distances and next-hop pointers.
- **Hash Maps / Dictionaries:** Extensively used for $\mathcal{O}(1)$ state tracking, such as mapping node coordinate metadata, traffic states, and $g\_scores$.
- **Sets:** Used for $O(1)$ cyclic-loop prevention (`visited.add()`) in graph traversals and to track `CLOSED_ROADS`.
- **FIFO Queues:** Standard arrays used as queues for layer-by-layer exploration in the Metro BFS algorithm.
