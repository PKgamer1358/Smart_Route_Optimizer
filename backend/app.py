import os
from flask import Flask, request, jsonify
from flask_cors import CORS

import graph_data
from dijkstra import run_dijkstra
from astar import run_astar
from floyd_warshall import run_floyd_warshall
from services.traffic_engine import start_traffic_simulation

app = Flask(__name__)
CORS(app)

# Helper to run a routing algorithm
def execute_routing(algorithm, origin, destination, weight_type):
    graph = graph_data.get_graph(weight_type)
    nodes_metadata = graph_data.NODES
    
    if algorithm == 'astar':
        return run_astar(graph, origin, destination, nodes_metadata, weight_type)
    elif algorithm == 'floyd_warshall':
        state_ver = graph_data.get_state_version()
        return run_floyd_warshall(graph, origin, destination, nodes_metadata, state_ver, weight_type)
    else: # default is dijkstra
        return run_dijkstra(graph, origin, destination, nodes_metadata)

@app.route('/api/network', methods=['GET'])
def get_network():
    """Returns nodes and edges with current traffic & closure status."""
    return jsonify({
        "nodes": graph_data.get_nodes(),
        "edges": graph_data.get_edges()
    })

@app.route('/api/status', methods=['GET'])
def get_status():
    """Returns the state version of the graph network (for polling)."""
    return jsonify({
        "version": graph_data.get_state_version(),
        "closed_count": len(graph_data.get_closures())
    })

@app.route('/api/route', methods=['POST'])
def find_route():
    """Calculates a route using a single algorithm and weight type."""
    data = request.json or {}
    origin = data.get('origin')
    destination = data.get('destination')
    algorithm = data.get('algorithm', 'dijkstra')
    weight_type = data.get('weight_type', 'time')
    
    if not origin or not destination:
        return jsonify({"error": "Origin and destination are required"}), 400
        
    if origin not in graph_data.NODES or destination not in graph_data.NODES:
        return jsonify({"error": f"Invalid nodes: {origin} or {destination}"}), 400
        
    res = execute_routing(algorithm, origin, destination, weight_type)
    path, cost, steps, nodes_visited, exec_time, memory = res
    
    if path is None:
        return jsonify({"error": "No route found (road might be closed)"}), 404
        
    # Generate coordinates and name list for path
    path_coords = [
        {
            "id": node,
            "name": graph_data.NODES[node]["name"],
            "lat": graph_data.NODES[node]["lat"],
            "lon": graph_data.NODES[node]["lon"]
        } for node in path
    ]
    
    # Compute unified path stats (distance, time, traffic, balanced score)
    stats = graph_data.compute_path_stats(path)
    
    return jsonify({
        "path": path_coords,
        "path_ids": path,
        "cost": cost,
        "distance_km": stats["distance_km"],
        "duration_min": stats["duration_min"],
        "traffic_score": stats["traffic_score"],
        "balanced_score": stats["balanced_score"],
        "steps": steps,
        "analytics": {
            "execution_time_ms": round(exec_time, 4),
            "memory_usage_kb": round(memory, 2),
            "nodes_visited": nodes_visited
        }
    })

@app.route('/api/compare-all', methods=['POST'])
def compare_all_algorithms():
    """Runs all 3 algorithms for the same route and compares performance."""
    data = request.json or {}
    origin = data.get('origin')
    destination = data.get('destination')
    weight_type = data.get('weight_type', 'time')
    
    if not origin or not destination:
        return jsonify({"error": "Origin and destination are required"}), 400
        
    if origin not in graph_data.NODES or destination not in graph_data.NODES:
        return jsonify({"error": "Invalid nodes"}), 400
        
    algorithms = ['dijkstra', 'astar', 'floyd_warshall']
    results = {}
    
    for algo in algorithms:
        res = execute_routing(algo, origin, destination, weight_type)
        path, cost, steps, nodes_visited, exec_time, memory = res
        
        if path is not None:
            stats = graph_data.compute_path_stats(path)
            results[algo] = {
                "found": True,
                "cost": cost,
                "distance_km": stats["distance_km"],
                "duration_min": stats["duration_min"],
                "path_ids": path,
                "analytics": {
                    "execution_time_ms": round(exec_time, 4),
                    "memory_usage_kb": round(memory, 2),
                    "nodes_visited": nodes_visited
                }
            }
        else:
            results[algo] = {
                "found": False,
                "analytics": {
                    "execution_time_ms": round(exec_time, 4),
                    "memory_usage_kb": round(memory, 2),
                    "nodes_visited": nodes_visited
                }
            }
            
    return jsonify(results)

@app.route('/api/recommendations', methods=['POST'])
def get_recommendations():
    """Calculates all 4 route recommendations: Fastest, Shortest, Least Traffic, Balanced."""
    data = request.json or {}
    origin = data.get('origin')
    destination = data.get('destination')
    algorithm = data.get('algorithm', 'dijkstra')
    
    if not origin or not destination:
        return jsonify({"error": "Origin and destination are required"}), 400
        
    if origin not in graph_data.NODES or destination not in graph_data.NODES:
        return jsonify({"error": "Invalid nodes"}), 400
        
    # Mapping recommendation type -> weight_type
    recs_config = {
        "fastest": "time",
        "shortest": "distance",
        "least_traffic": "traffic",
        "balanced": "balanced"
    }
    
    recommendations = {}
    for label, weight_type in recs_config.items():
        res = execute_routing(algorithm, origin, destination, weight_type)
        path, cost, _, nodes_visited, exec_time, memory = res
        
        if path is not None:
            stats = graph_data.compute_path_stats(path)
            path_coords = [
                {
                    "id": node,
                    "name": graph_data.NODES[node]["name"],
                    "lat": graph_data.NODES[node]["lat"],
                    "lon": graph_data.NODES[node]["lon"]
                } for node in path
            ]
            recommendations[label] = {
                "found": True,
                "path": path_coords,
                "path_ids": path,
                "distance_km": stats["distance_km"],
                "duration_min": stats["duration_min"],
                "traffic_score": stats["traffic_score"],
                "balanced_score": stats["balanced_score"],
                "analytics": {
                    "execution_time_ms": round(exec_time, 4),
                    "memory_usage_kb": round(memory, 2),
                    "nodes_visited": nodes_visited
                }
            }
        else:
            recommendations[label] = {
                "found": False
            }
            
    return jsonify(recommendations)

@app.route('/api/closure/close', methods=['POST'])
def close_road_endpoint():
    """Closes a road between source and destination."""
    data = request.json or {}
    u = data.get('source')
    v = data.get('destination')
    
    if not u or not v:
        return jsonify({"error": "Source and destination are required"}), 400
        
    if graph_data.close_road(u, v):
        return jsonify({"message": f"Road {u} - {v} closed successfully", "version": graph_data.get_state_version()})
    return jsonify({"error": "Road not found in network"}), 404

@app.route('/api/closure/open', methods=['POST'])
def open_road_endpoint():
    """Opens a road between source and destination."""
    data = request.json or {}
    u = data.get('source')
    v = data.get('destination')
    
    if not u or not v:
        return jsonify({"error": "Source and destination are required"}), 400
        
    if graph_data.open_road(u, v):
        return jsonify({"message": f"Road {u} - {v} opened successfully", "version": graph_data.get_state_version()})
    return jsonify({"error": "Road is not closed"}), 404

@app.route('/api/traffic/update', methods=['POST'])
def update_traffic_endpoint():
    """Manually sets traffic level on a specific edge."""
    data = request.json or {}
    u = data.get('source')
    v = data.get('destination')
    level = data.get('level')
    
    if not u or not v or not level:
        return jsonify({"error": "Source, destination, and level are required"}), 400
        
    if graph_data.update_traffic(u, v, level):
        return jsonify({"message": f"Traffic on {u} - {v} updated to {level}", "version": graph_data.get_state_version()})
    return jsonify({"error": "Edge not found in network"}), 404

# Backwards compatible endpoints for original frontend
@app.route('/find-route', methods=['POST'])
def find_route_legacy():
    data = request.json or {}
    origin = data.get('origin')
    destination = data.get('destination')
    
    # Check if they are full names or IDs
    # Map name -> ID if necessary
    node_id_map = {v['name']: k for k, v in graph_data.NODES.items()}
    origin_id = origin if origin in graph_data.NODES else node_id_map.get(origin)
    destination_id = destination if destination in graph_data.NODES else node_id_map.get(destination)
    
    if not origin_id or not destination_id:
        return jsonify({"error": "Invalid origin or destination"}), 400
        
    res = execute_routing('dijkstra', origin_id, destination_id, 'time')
    path, cost, steps, nodes_visited, exec_time, memory = res
    
    if path is None:
        return jsonify({"error": "No route found"}), 404
        
    path_coords = [{"name": graph_data.NODES[node]["name"], "lat": graph_data.NODES[node]["lat"], "lon": graph_data.NODES[node]["lon"]} for node in path]
    path_names = [graph_data.NODES[node]["name"] for node in path]
    stats = graph_data.compute_path_stats(path)
    
    return jsonify({
        "path": path_coords,
        "path_names": path_names,
        "cost": cost,
        "distance_km": stats["distance_km"],
        "duration_min": stats["duration_min"],
        "steps": steps
    })

@app.route('/update-traffic', methods=['POST'])
def update_traffic_legacy():
    data = request.json or {}
    u = data.get('u')
    v = data.get('v')
    penalty = data.get('penalty', 0)
    
    # Map name to ID
    node_id_map = {v['name']: k for k, v in graph_data.NODES.items()}
    u_id = u if u in graph_data.NODES else node_id_map.get(u)
    v_id = v if v in graph_data.NODES else node_id_map.get(v)
    
    if not u_id or not v_id:
        return jsonify({"error": "Nodes u and v are required"}), 400
        
    success = graph_data.update_edge_weight(u_id, v_id, penalty)
    if success:
        return jsonify({"message": "Traffic updated successfully"}), 200
    else:
        return jsonify({"error": "Edge not found"}), 404

@app.route('/nodes', methods=['GET'])
def get_nodes_legacy():
    # Return formatted in original way name -> {lat, lon}
    compat_nodes = {}
    for k, v in graph_data.NODES.items():
        compat_nodes[v['name']] = {"lat": v['lat'], "lon": v['lon']}
    return jsonify(compat_nodes)

if __name__ == '__main__':
    # Start traffic engine simulator in background
    start_traffic_simulation(graph_data, interval_seconds=15)
    app.run(debug=True, port=5000)
