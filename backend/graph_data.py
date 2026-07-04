import os
import json

# Global variables for state management
NODES = {}        # Backwards compatibility map of node_name: {lat, lon}
NODES_LIST = []   # List of node dictionaries
EDGES_LIST = []   # List of edge dictionaries
TRAFFIC = {}      # Maps sorted tuple (node1, node2) -> traffic level ('LOW', 'MEDIUM', 'HIGH', 'SEVERE')
CLOSED_ROADS = set()  # Set of sorted tuples (node1, node2) representing blocked roads
STATE_VERSION = 0 # Increments when traffic or closures change

# Path to roads.json
DATA_DIR = os.path.dirname(os.path.abspath(__file__))
ROADS_JSON_PATH = os.path.join(DATA_DIR, 'data', 'roads.json')

TRAFFIC_MULTIPLIERS = {
    'LOW': 1.0,
    'MEDIUM': 1.3,
    'HIGH': 1.7,
    'SEVERE': 2.5
}

def load_graph_data():
    global NODES, NODES_LIST, EDGES_LIST, TRAFFIC, CLOSED_ROADS, STATE_VERSION
    if not os.path.exists(ROADS_JSON_PATH):
        raise FileNotFoundError(f"Road network file not found at {ROADS_JSON_PATH}")
        
    with open(ROADS_JSON_PATH, 'r') as f:
        data = json.load(f)
        
    NODES_LIST = data.get('nodes', [])
    EDGES_LIST = data.get('edges', [])
    
    # Rebuild NODES compatibility dictionary
    NODES.clear()
    for node in NODES_LIST:
        # We want to support indexing by both id and name for flexibility
        NODES[node['id']] = {
            "name": node['name'],
            "lat": node['lat'],
            "lon": node['lng']
        }
        
    # Reinitialize traffic
    TRAFFIC.clear()
    for edge in EDGES_LIST:
        key = tuple(sorted([edge['source'], edge['destination']]))
        TRAFFIC[key] = 'LOW'
        
    CLOSED_ROADS.clear()
    STATE_VERSION = 0
    print(f"Loaded {len(NODES_LIST)} nodes and {len(EDGES_LIST)} edges from roads.json.")

# Load initial data on import
load_graph_data()

def get_nodes():
    return NODES_LIST

def get_edges():
    # Return edges along with their current traffic and closure status
    enriched_edges = []
    for edge in EDGES_LIST:
        u = edge['source']
        v = edge['destination']
        key = tuple(sorted([u, v]))
        enriched_edges.append({
            "source": u,
            "destination": v,
            "distance": edge['distance'],
            "base_time": edge['base_time'],
            "traffic": TRAFFIC.get(key, 'LOW'),
            "multiplier": TRAFFIC_MULTIPLIERS.get(TRAFFIC.get(key, 'LOW'), 1.0),
            "closed": key in CLOSED_ROADS
        })
    return enriched_edges

def update_traffic(u: str, v: str, level: str) -> bool:
    global STATE_VERSION
    if level not in TRAFFIC_MULTIPLIERS:
        return False
        
    key = tuple(sorted([u, v]))
    # Verify edge exists
    edge_exists = False
    for edge in EDGES_LIST:
        if tuple(sorted([edge['source'], edge['destination']])) == key:
            edge_exists = True
            break
            
    if edge_exists:
        TRAFFIC[key] = level
        STATE_VERSION += 1
        return True
    return False

def close_road(u: str, v: str) -> bool:
    global STATE_VERSION
    key = tuple(sorted([u, v]))
    edge_exists = False
    for edge in EDGES_LIST:
        if tuple(sorted([edge['source'], edge['destination']])) == key:
            edge_exists = True
            break
            
    if edge_exists:
        CLOSED_ROADS.add(key)
        STATE_VERSION += 1
        return True
    return False

def open_road(u: str, v: str) -> bool:
    global STATE_VERSION
    key = tuple(sorted([u, v]))
    if key in CLOSED_ROADS:
        CLOSED_ROADS.remove(key)
        STATE_VERSION += 1
        return True
    return False

def get_closures():
    return [{"source": u, "destination": v} for u, v in CLOSED_ROADS]

def get_state_version():
    return STATE_VERSION

def get_graph(weight_type='time'):
    """
    Returns an adjacency dictionary: {node_id: {neighbor_id: weight}}
    If a road is closed, it is omitted.
    weight_types:
      - 'time': base_time * traffic_multiplier
      - 'distance': distance
      - 'traffic': traffic_multiplier
      - 'balanced': 0.5 * time + 0.3 * distance + 0.2 * traffic
    """
    graph = {node['id']: {} for node in NODES_LIST}
    
    for edge in EDGES_LIST:
        u = edge['source']
        v = edge['destination']
        key = tuple(sorted([u, v]))
        
        # Skip closed roads
        if key in CLOSED_ROADS:
            continue
            
        dist = edge['distance']
        base_time = edge['base_time']
        traffic_level = TRAFFIC.get(key, 'LOW')
        mult = TRAFFIC_MULTIPLIERS[traffic_level]
        
        # Calculate weight
        if weight_type == 'time':
            weight = base_time * mult
        elif weight_type == 'distance':
            weight = dist
        elif weight_type == 'traffic':
            # Weight purely by traffic multiplier (to avoid traffic at all costs)
            weight = mult
        elif weight_type == 'balanced':
            # score = 0.5 * time + 0.3 * distance + 0.2 * traffic
            time_val = base_time * mult
            weight = 0.5 * time_val + 0.3 * dist + 0.2 * mult
        else:
            weight = base_time * mult
            
        graph[u][v] = weight
        graph[v][u] = weight # Bidirectional
        
    return graph

# Maintain backward-compatible functions for current app.py
def update_edge_weight(u, v, penalty):
    # Determine traffic level based on penalty
    # Map penalty back to a level roughly
    if penalty <= 0:
        level = 'LOW'
    elif penalty < 5:
        level = 'MEDIUM'
    elif penalty < 15:
        level = 'HIGH'
    else:
        level = 'SEVERE'
    return update_traffic(u, v, level)

def compute_path_stats(path):
    """
    Computes cumulative statistics (distance, time, traffic congestion score, balanced score)
    for a list of node IDs.
    """
    if not path or len(path) < 2:
        return {
            "distance_km": 0.0,
            "duration_min": 0.0,
            "traffic_score": 0.0,
            "balanced_score": 0.0
        }
        
    total_dist = 0.0
    total_time = 0.0
    total_traffic = 0.0
    
    # Create adjacency lookup for edges
    edges_lookup = {}
    for edge in EDGES_LIST:
        key = tuple(sorted([edge['source'], edge['destination']]))
        edges_lookup[key] = edge
        
    for i in range(len(path) - 1):
        u, v = path[i], path[i+1]
        key = tuple(sorted([u, v]))
        edge = edges_lookup.get(key)
        if edge:
            dist = edge['distance']
            base_time = edge['base_time']
            level = TRAFFIC.get(key, 'LOW')
            mult = TRAFFIC_MULTIPLIERS[level]
            
            total_dist += dist
            total_time += base_time * mult
            total_traffic += mult
        else:
            # Fallback if no direct edge
            total_dist += 0.0
            
    # score = 0.5 * time + 0.3 * distance + 0.2 * traffic
    balanced = 0.5 * total_time + 0.3 * total_dist + 0.2 * total_traffic
    
    return {
        "distance_km": round(total_dist, 2),
        "duration_min": round(total_time, 2),
        "traffic_score": round(total_traffic, 2),
        "balanced_score": round(balanced, 2)
    }

