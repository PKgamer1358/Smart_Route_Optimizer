import time
import sys

# Cache for Floyd-Warshall matrices
_cached_version = -1
# Maps weight_type -> distance_matrix
_cached_dist = {}
# Maps weight_type -> next_hop_matrix
_cached_next = {}

def run_floyd_warshall(graph, start, end, nodes_metadata, state_version, weight_type='time'):
    """
    Computes/retrieves Floyd-Warshall paths.
    """
    global _cached_version, _cached_dist, _cached_next
    

    start_time = time.perf_counter()
    
    nodes = list(graph.keys())
    V = len(nodes)
    
    # Check if cache is stale
    if _cached_version != state_version or weight_type not in _cached_dist:
        # Recompute Floyd-Warshall for this weight_type
        dist = {u: {v: float('inf') for v in nodes} for u in nodes}
        next_hop = {u: {v: None for v in nodes} for u in nodes}
        
        for u in nodes:
            dist[u][u] = 0.0
            
        for u in nodes:
            for v, w in graph[u].items():
                dist[u][v] = w
                next_hop[u][v] = v
                
        # Main dynamic programming loops
        for k in nodes:
            for i in nodes:
                for j in nodes:
                    if dist[i][k] + dist[k][j] < dist[i][j]:
                        dist[i][j] = dist[i][k] + dist[k][j]
                        next_hop[i][j] = next_hop[i][k]
                        
        # Store in cache
        if _cached_version != state_version:
            _cached_dist.clear()
            _cached_next.clear()
            _cached_version = state_version
            
        _cached_dist[weight_type] = dist
        _cached_next[weight_type] = next_hop
        
    else:
        # Cache hit
        dist = _cached_dist[weight_type]
        next_hop = _cached_next[weight_type]
        
    # Reconstruct path from next_hop matrix
    path = []
    nodes_visited_count = V # FW processes all V nodes during computation
    
    if dist[start][end] == float('inf'):
        end_time = time.perf_counter()
        exec_time_ms = (end_time - start_time) * 1000.0
        memory_kb = (sys.getsizeof(dist) + sys.getsizeof(next_hop)) / 1024.0
        return None, float('inf'), [], nodes_visited_count, exec_time_ms, memory_kb
        
    curr = start
    path.append(curr)
    while curr != end:
        curr = next_hop[curr][end]
        if curr is None:
            break
        path.append(curr)
        
    end_time = time.perf_counter()
    
    exec_time_ms = (end_time - start_time) * 1000.0
    memory_kb = (sys.getsizeof(dist) + sys.getsizeof(next_hop)) / 1024.0
    
    # Steps visualization simulation for FW (just a summary of DP state)
    steps = [
        {
            "step": 1,
            "visiting": "Floyd-Warshall Matrix Lookup",
            "relaxations": [
                {
                    "edge": f"Lookup {start} → {end}",
                    "old_cost": "N/A",
                    "new_cost": f"{dist[start][end]:.2f}",
                    "relaxed": True
                }
            ],
            "pq_state": []
        }
    ]
    
    return path, dist[start][end], steps, nodes_visited_count, exec_time_ms, memory_kb
