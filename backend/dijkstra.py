import heapq
import time
import sys

def run_dijkstra(graph, start, end, nodes_metadata=None):
    """
    Runs Dijkstra's algorithm on the given graph.
    Returns:
        path: list of node IDs
        cost: total path cost
        steps: list of step-by-step trace dictionaries
        nodes_visited: number of unique nodes popped from priority queue
        exec_time_ms: execution time in milliseconds
        memory_kb: peak memory usage in kilobytes
    """

    start_time = time.perf_counter()
    
    queue = []
    heapq.heappush(queue, (0, start))
    
    distances = {node: float('inf') for node in graph}
    distances[start] = 0
    
    previous = {node: None for node in graph}
    
    steps = []
    visited = set()
    step_counter = 1
    
    while queue:
        current_distance, current_node = heapq.heappop(queue)
        
        if current_node in visited:
            continue
            
        visited.add(current_node)
        
        # Human readable labels for step tracing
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
                
            old_cost = distances[neighbor]
            new_cost = current_distance + weight
            
            neighbor_label = nodes_metadata.get(neighbor, {}).get("name", neighbor) if nodes_metadata else neighbor
            
            relax_info = {
                "edge": f"{visiting_label} → {neighbor_label}",
                "old_cost": f"{old_cost:.2f}" if old_cost != float('inf') else "∞",
                "new_cost": f"{new_cost:.2f}",
                "relaxed": new_cost < old_cost
            }
            step_info["relaxations"].append(relax_info)
            
            if new_cost < old_cost:
                distances[neighbor] = new_cost
                previous[neighbor] = current_node
                heapq.heappush(queue, (new_cost, neighbor))
                
        # Format PQ state for frontend
        pq_state = sorted([(cost, node) for cost, node in queue if node not in visited])
        step_info["pq_state"] = [
            {
                "node": nodes_metadata.get(n, {}).get("name", n) if nodes_metadata else n, 
                "cost": f"{c:.2f}"
            } for c, n in pq_state
        ]
        
        steps.append(step_info)
        
    end_time = time.perf_counter()
    # Thread-safe memory estimation
    memory_kb = (sys.getsizeof(queue) + sys.getsizeof(distances) + sys.getsizeof(visited) + sys.getsizeof(previous)) / 1024.0
    
    # Reconstruct path
    path = []
    curr = end
    while curr is not None:
        path.append(curr)
        curr = previous[curr]
    path.reverse()
    
    exec_time_ms = (end_time - start_time) * 1000.0

    nodes_visited_count = len(visited)
    
    if distances[end] == float('inf') or path[0] != start:
        return None, float('inf'), steps, nodes_visited_count, exec_time_ms, memory_kb
        
    return path, distances[end], steps, nodes_visited_count, exec_time_ms, memory_kb
