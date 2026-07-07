# Algorithm Explanations: Bengaluru Smart Route Optimizer

This document provides a detailed explanation of the core pathfinding algorithms and data structures used in the **Bengaluru Smart Route Optimizer** project, detailing how they work and how they are implemented within our specific context.

---

## 1. Dijkstra's Algorithm
**File Location:** `backend/dijkstra.py` and `bengaluru-map/src/lib/dijkstra.ts`

### Overview
Dijkstra's Algorithm is a fundamental graph search algorithm that finds the shortest path between a starting node and all other nodes in a graph with non-negative edge weights. It is guaranteed to find the optimal path.

### How it Works
1. **Initialization:** It maintains a priority queue (min-heap) of nodes to visit, ordered by their current known shortest distance from the start node. The start node has a distance of `0`, and all other nodes initially have a distance of `infinity`.
2. **Exploration:** It extracts the node with the minimum distance from the priority queue.
3. **Relaxation:** For the extracted node, it examines all its neighbors. If the distance to the current node plus the edge weight to the neighbor is less than the neighbor's currently known distance, it updates the neighbor's distance (this is called "relaxation") and pushes the neighbor into the priority queue with the new distance.
4. **Termination:** The process repeats until the destination node is extracted from the priority queue or the queue becomes empty.

### Project Implementation Context
- **Data Structure:** Uses Python's `heapq` module to efficiently pop the node with the lowest cost.
- **Trace Generation:** The implementation captures step-by-step trace data (which nodes are visited, edge relaxations, and priority queue state) so the frontend can visually replay the algorithm's execution on the map.
- **Time Complexity:** $\mathcal{O}((V + E) \log V)$ where $V$ is vertices and $E$ is edges.

---

## 2. A* (A-Star) Search Algorithm
**File Location:** `backend/astar.py`

### Overview
A* Search is an informed graph search algorithm. It is similar to Dijkstra's but it uses a **heuristic** to guide its search towards the destination, making it significantly faster in practice while still guaranteeing an optimal path (provided the heuristic is admissible and consistent).

### How it Works
1. **Evaluation Function:** A* uses an evaluation function $f(n) = g(n) + h(n)$ for each node $n$:
   - $g(n)$: The exact cost of the path from the start node to node $n$.
   - $h(n)$: The heuristic estimated cost from node $n$ to the destination.
2. **Priority Queue:** The priority queue is ordered by the lowest $f(n)$ value.
3. **Exploration:** It explores nodes that appear to be closest to the destination first, heavily pruning the search space compared to Dijkstra's radial expansion.

### Project Implementation Context
- **Heuristic Used:** The project uses the **Haversine Distance** formula, which calculates the exact great-circle distance (crow-flies distance) between two geographic coordinates (`lat`, `lon`).
- **Admissibility:** Since straight-line distance is always less than or equal to the actual road network distance, our Haversine heuristic never overestimates the cost. This makes it admissible, guaranteeing that A* finds the shortest path.
- **Weight Scaling:** The heuristic is dynamically scaled based on the selected weight type (`time`, `distance`, `traffic`, `balanced`) to remain admissible across different metrics.

---

## 3. Floyd-Warshall Algorithm
**File Location:** `backend/floyd_warshall.py`

### Overview
The Floyd-Warshall algorithm is an All-Pairs Shortest Path (APSP) algorithm. Unlike Dijkstra and A*, which find paths from a single source, Floyd-Warshall finds the shortest paths between **every pair of nodes** in the graph simultaneously.

### How it Works
1. **Matrix Initialization:** It initializes a $V \times V$ distance matrix, where the distance from a node to itself is `0`, the distance to its direct neighbors is the edge weight, and all other distances are `infinity`. It also maintains a "next hop" matrix to reconstruct paths.
2. **Dynamic Programming:** It uses three nested loops to iteratively improve the shortest path between every pair of nodes $(i, j)$ by considering if a path through an intermediate node $k$ is shorter than the current known path.
3. **Equation:** `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`

### Project Implementation Context
- **Precomputation & Caching:** Because its time complexity is high ($\mathcal{O}(V^3)$), it is too slow to run on every user request. Instead, the backend **caches** the resulting matrices (`_cached_dist` and `_cached_next`).
- **State Versioning:** The matrices are tied to a `state_version`. If traffic changes or a road is closed, the state version increments, and Floyd-Warshall is recomputed in the background. On cache hit, retrieving a route takes $\mathcal{O}(1)$ time.

---

## 4. Breadth-First Search (BFS)
**File Location:** `bengaluru-map/src/lib/metroData.ts`

### Overview
BFS is a traversal algorithm used for unweighted graphs. It explores the graph layer by layer, visiting all immediate neighbors of a node before moving deeper.

### How it Works
1. **Queue:** It uses a standard FIFO (First-In-First-Out) queue.
2. **Exploration:** Starting from the source, it adds all neighbors to the queue. It then dequeues a node, visits its unvisited neighbors, and adds them to the queue.
3. **Shortest Path in Unweighted Graphs:** Because it explores radially step-by-step, the first time it reaches the destination node, it guarantees it found the path with the minimum number of edges (hops).

### Project Implementation Context
- **Metro Network:** BFS is specifically used for the client-side Namma Metro navigation. Since traversing from one metro station to adjacent stations typically has a uniform "hop" cost, treating it as an unweighted graph and using BFS provides an incredibly fast and accurate way to find the route with the fewest station transfers.

---

## 5. Multi-Criteria Weighted Scoring (Greedy Best-First)
**File Location:** `bengaluru-map/src/lib/recommender.ts`

### Overview
Choosing the "best" mode of transport (Car, Bike, Metro, Walk) is a Multi-Criteria Optimization Problem. Pure shortest-path algorithms ignore the human elements like cost, comfort, and environmental factors. This algorithm evaluates modes by assigning normalized weights to conflicting objectives to produce a single comparable score.

### How it Works
1. **Scoring Formula:** `score = w_time * t_norm + w_cost * c_norm + w_comfort * (1 - comfort_norm)`
2. **Normalization:** It normalizes the time and cost to a `[0, 1]` scale so that they can be compared equitably.
3. **Greedy Best-First:** The algorithm greedily selects the mode with the minimum computed score.

### Project Implementation Context
- **Weights:** $w_{time} = 0.40$, $w_{cost} = 0.35$, $w_{comfort} = 0.25$
- **DP Memoization:** Per-mode results are memoized/cached to avoid redundant cost calculations when the same routes and coordinates are evaluated consecutively.

---

## Core Data Structures Used

The algorithms above rely heavily on efficient data structures to achieve optimal time complexities:

1. **Adjacency Dictionary (Graphs):**
   - *Where:* `backend/graph_data.py` (`get_graph()`)
   - *Format:* `{ node_id: { neighbor_id: weight, ... }, ... }`
   - *Why:* Provides $\mathcal{O}(1)$ access time to check neighbors of any given node and their corresponding edge weights. Extremely memory-efficient for sparse road networks.

2. **Priority Queue (Min-Heap):**
   - *Where:* `backend/dijkstra.py` and `backend/astar.py`
   - *Why:* Used to repeatedly fetch the "next most promising node" (lowest distance or $f$-score) in $\mathcal{O}(\log V)$ time instead of $\mathcal{O}(V)$ time, drastically speeding up the search space expansion.

3. **2D Matrices / Arrays:**
   - *Where:* `backend/floyd_warshall.py`
   - *Why:* Required for dynamic programming all-pairs shortest paths. Stored as nested dictionaries acting as a $V \times V$ matrix (`dist[i][j]`) to provide $\mathcal{O}(1)$ lookups for precomputed paths.

4. **Hash Maps / Hash Tables (Dictionaries):**
   - *Where:* Everywhere (`NODES`, `TRAFFIC`, `g_scores`, `distances`)
   - *Why:* Used to map coordinates, names, and state variables in $\mathcal{O}(1)$ time. 

5. **Sets:**
   - *Where:* Graph traversals (`visited.add()`) and global state (`CLOSED_ROADS`)
   - *Why:* Provides $\mathcal{O}(1)$ time complexity for checking if a node has already been processed (preventing infinite loops in graph cycles) or if a road is currently closed.

6. **FIFO Queues:**
   - *Where:* `bengaluru-map/src/lib/metroData.ts`
   - *Why:* Required for Breadth-First Search to ensure the graph is traversed strictly layer-by-layer (first-in, first-out).
