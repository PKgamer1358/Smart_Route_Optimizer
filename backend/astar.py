import heapq
import time
import math
import sys

def estimate_heuristic(u, v, nodes_metadata, weight_type='time'):
    """
    Euclidean distance heuristic scaled according to the metric type.
    """
    if not nodes_metadata or u not in nodes_metadata or v not in nodes_metadata:
        return 0.0
        
    u_lat = nodes_metadata[u]['lat']
    u_lon = nodes_metadata[u]['lon']
    v_lat = nodes_metadata[v]['lat']
    v_lon = nodes_metadata[v]['lon']
    
    # Calculate actual Haversine distance for admissible heuristic
    R = 6371.0
    lat1, lon1 = math.radians(u_lat), math.radians(u_lon)
    lat2, lon2 = math.radians(v_lat), math.radians(v_lon)
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = math.sin(dlat / 2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    dist_km = R * c
    
    if weight_type == 'distance':
        return dist_km
    elif weight_type == 'time':
        # Underestimate time: assuming speed of 60 km/h (1 km/min)
        return dist_km * 1.0
    elif weight_type == 'traffic':
        # Minimum traffic penalty multiplier is 1.0
        return dist_km * 0.1
    elif weight_type == 'balanced':
        # score = 0.5 * time + 0.3 * distance + 0.2 * traffic
        # Est: 0.5 * (dist_km * 1.0) + 0.3 * dist_km + 0.2 * 1.0
        return 0.8 * dist_km + 0.2
    return dist_km

def run_astar(graph, start, end, nodes_metadata, weight_type='time'):
    """
    Runs A* Search algorithm on the given graph.
    """

    start_time = time.perf_counter()
    
    # Priority queue holds (f_score, g_score, current_node)
    # We prioritize by f_score = g_score + heuristic
    queue = []
    h_start = estimate_heuristic(start, end, nodes_metadata, weight_type)
    heapq.heappush(queue, (h_start, 0, start))
    
    g_scores = {node: float('inf') for node in graph}
    g_scores[start] = 0
    
    previous = {node: None for node in graph}
    
    steps = []
    visited = set()
    step_counter = 1
    
    while queue:
        f_score, g_score, current_node = heapq.heappop(queue)
        
        if current_node in visited:
            continue
            
        visited.add(current_node)
        
        visiting_label = nodes_metadata.get(current_node, {}).get("name", current_node) if nodes_metadata else current_node
        
        step_info = {
            "step": step_counter,
            "visiting": visiting_label,
            "relaxations": [],
            "pq_state": []
        }
        step_counter += 1
        
        if current_node == end:
            steps.append(step_info)
            break
            
        for neighbor, weight in graph[current_node].items():
            if neighbor in visited:
                continue
                
            old_g = g_scores[neighbor]
            new_g = g_score + weight
            
            neighbor_label = nodes_metadata.get(neighbor, {}).get("name", neighbor) if nodes_metadata else neighbor
            
            relaxed = new_g < old_g
            
            if relaxed:
                g_scores[neighbor] = new_g
                previous[neighbor] = current_node
                h_val = estimate_heuristic(neighbor, end, nodes_metadata, weight_type)
                new_f = new_g + h_val
                heapq.heappush(queue, (new_f, new_g, neighbor))
                
            relax_info = {
                "edge": f"{visiting_label} → {neighbor_label}",
                "old_cost": f"{old_g:.2f}" if old_g != float('inf') else "∞",
                "new_cost": f"{new_g:.2f}",
                "relaxed": relaxed
            }
            step_info["relaxations"].append(relax_info)
            
        # Format PQ state for frontend (sort by f_score)
        pq_state = sorted([(f, g, node) for f, g, node in queue if node not in visited])
        step_info["pq_state"] = [
            {
                "node": nodes_metadata.get(n, {}).get("name", n) if nodes_metadata else n, 
                "cost": f"f:{f:.1f}=g:{g:.1f}"
            } for f, g, n in pq_state[:5]
        ]
        
        steps.append(step_info)
        
    end_time = time.perf_counter()
    # Thread-safe memory estimation
    memory_kb = (sys.getsizeof(queue) + sys.getsizeof(g_scores) + sys.getsizeof(visited) + sys.getsizeof(previous)) / 1024.0
    
    path = []
    curr = end
    while curr is not None:
        path.append(curr)
        curr = previous[curr]
    path.reverse()
    
    exec_time_ms = (end_time - start_time) * 1000.0

    nodes_visited_count = len(visited)
    
    if g_scores[end] == float('inf') or path[0] != start:
        return None, float('inf'), steps, nodes_visited_count, exec_time_ms, memory_kb
        
    return path, g_scores[end], steps, nodes_visited_count, exec_time_ms, memory_kb
